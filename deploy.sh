#!/usr/bin/env bash
#
# Puts the newest main branch live. Run it on the server, in the project folder:
#
#   ./deploy.sh
#
# What to check before and after is in docs/DEPLOY_CHECKLIST.md.
# It can be run again after a failure: every step is safe to repeat.
#
# Run it as the user who owns the code. The website usually runs as another user, such as
# www-data, who owns the storage folder. Commands that write there run as that user, through
# sudo: private folders can only be opened by the user who made them.

set -euo pipefail

BRANCH=main
BACKUP_DIR=storage/backups
STEP='Checks'
CODE_CHANGED=no
WEB_USER="$(ls -ld storage 2> /dev/null | awk '{print $3}' || true)"

step() {
    STEP="$1"
    printf '\n==> %s\n' "$STEP"
}

warn() {
    printf 'WARNING: %s\n' "$1" >&2
}

stop() {
    printf 'STOPPED: %s\nNothing was changed.\n' "$1" >&2
    exit 1
}

as_web_user() {
    if [ "$WEB_USER" = "$(id -un)" ]; then
        "$@"
    else
        sudo -u "$WEB_USER" "$@"
    fi
}

artisan() {
    as_web_user php artisan "$@"
}

# Before the new code arrives the old site still works, so it goes back online.
# Afterwards the code and the database may not match, so the site stays closed.
on_exit() {
    [ "$?" -ne 0 ] || return 0
    printf '\nFAILED at: %s\n' "$STEP" >&2

    if [ "$CODE_CHANGED" = no ]; then
        artisan up || true
        echo 'The old version is still in place. Fix the problem and run ./deploy.sh again.' >&2
    else
        echo 'The site stays in maintenance mode. Fix the problem and run ./deploy.sh again.' >&2
        echo "To go back instead, see docs/DEPLOY_CHECKLIST.md. The backups are in $BACKUP_DIR." >&2
    fi
}

# Runs PHP code inside the application, for values that depend on .env.
app_php() {
    php -r 'require "vendor/autoload.php";
        (require "bootstrap/app.php")->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
        use Illuminate\Support\Facades\DB;
        '"$1"
}

check_server() {
    [ -f artisan ] && [ -d storage ] || stop 'Run this in the project folder.'
    [ -O .git ] || stop 'Run this as the user who owns the code, not as root or the website user.'
    [ -r .env ] || stop 'You may not read the .env file.'
    [ -w storage ] || stop "You may not write to the storage folder. Your user has to be in the group of $WEB_USER."
    as_web_user test -w bootstrap/cache || stop "sudo was refused, or $WEB_USER may not write to bootstrap/cache."
    [ "$(git branch --show-current)" = "$BRANCH" ] || stop "The server is not on the $BRANCH branch."
    git diff --quiet HEAD || stop 'Files were changed on the server. See: git status'

    local tool
    for tool in composer npm pg_dump tar curl; do
        command -v "$tool" > /dev/null || stop "$tool is not installed."
    done

    php -r 'exit(function_exists("imagewebp") ? 0 : 1);' || stop 'PHP needs the GD extension with WebP, for the photos.'
    [ "$(app_php 'echo DB::getDriverName();')" = pgsql ] || stop 'The backup only works with PostgreSQL.'
}

# A migration links users to their organisation, and fails on users whose organisation is gone.
check_users() {
    local orphans
    orphans="$(app_php 'echo DB::table("users")->whereNotNull("organization_id")
        ->whereNotIn("organization_id", DB::table("organizations")->select("id"))->count();')"

    [ "$orphans" = 0 ] || stop "$orphans user(s) belong to an organisation that does not exist. Correct them first."
}

# Runs in its own shell, so the password and the file mode do not reach the other steps.
back_up() (
    umask 077
    mkdir -p "$BACKUP_DIR"
    local name
    name="$BACKUP_DIR/$(date +%Y-%m-%d_%H%M%S)"

    PGHOST="$(app_php 'echo DB::getConfig("host");')"
    PGPORT="$(app_php 'echo DB::getConfig("port");')"
    PGUSER="$(app_php 'echo DB::getConfig("username");')"
    PGPASSWORD="$(app_php 'echo DB::getConfig("password");')"
    PGDATABASE="$(app_php 'echo DB::getConfig("database");')"
    export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE

    pg_dump --format=custom --file="$name.dump"
    as_web_user tar -czf - storage/app > "$name-photos.tar.gz"
    git rev-parse HEAD > "$name.commit"
    ls -lh "$name"*
)

get_new_code() {
    step 'Checks'
    check_server
    check_users
    git fetch --quiet origin "$BRANCH" || stop 'GitHub could not be reached.'
    git merge-base --is-ancestor HEAD "origin/$BRANCH" || stop "The server has commits that are not in $BRANCH."
    echo "New commits: $(git rev-list --count "HEAD..origin/$BRANCH")"

    trap on_exit EXIT

    step 'Close the site'
    artisan down --retry=60

    step 'Back up the database and the files'
    back_up

    step 'Get the new code'
    CODE_CHANGED=yes
    # Old cached settings and routes would otherwise be used by the steps below.
    artisan config:clear
    artisan route:clear
    git merge --ff-only --no-stat "origin/$BRANCH"

    # The rest has to run from the new version of this script.
    exec bash ./deploy.sh --after-new-code
}

install_new_code() {
    CODE_CHANGED=yes
    trap on_exit EXIT

    step 'Install the PHP packages'
    composer install --no-dev --optimize-autoloader --no-interaction
    # Composer ends the sudo session. Asking here avoids a wait at a closed site after the build.
    echo 'Your password may be needed again:'
    as_web_user true

    step 'Build the pages'
    # The build tools are dev packages, which npm leaves out on a production server.
    npm ci --include=dev
    npm run build

    step 'Update the database'
    artisan migrate --force
    artisan rbac:sync
    artisan statuses:sync

    step 'Move old photos to private storage'
    artisan media:move-to-private || warn 'Some photos were not moved. They are listed above and stay where they are.'

    step 'Refresh the caches'
    artisan optimize

    step 'Restart the background programs'
    # They stop here and Supervisor starts them again with the new code. "php artisan reload"
    # is no help: with Horizon installed it needs Redis and leaves plain queue workers running.
    artisan queue:restart
    artisan reverb:restart
    if pgrep -f 'artisan horizon' > /dev/null; then
        artisan horizon:terminate
    fi

    step 'Open the site'
    artisan up

    trap - EXIT
    check_result
}

# The site is open by now, so a problem here is reported and changes nothing.
check_result() {
    step 'Final checks'

    local url
    url="$(app_php 'echo url("/up");')"
    curl --fail --silent --show-error --max-time 20 --output /dev/null "$url" || warn "$url does not answer."

    # Supervisor needs a moment to start the worker again.
    sleep 10
    pgrep -f 'artisan (queue:work|horizon)' > /dev/null \
        || warn 'No queue worker is running, so points and exports will not work. See: sudo supervisorctl status'

    echo "Done. Live version: $(git log -1 --format='%h %s')"
}

if [ "${1:-}" = --after-new-code ]; then
    install_new_code
else
    get_new_code
fi
