# Deploy checklist

`deploy.sh` runs every command of a release. This list holds what a person has to check.

## 1. Before

- [ ] The release is merged into `main`.
- [ ] You are logged in as the user who owns the code (on the live server `uppscb`), in the project folder. The script runs some commands as the website user (`www-data`) and asks for your password **twice**: at the start, and again after the PHP packages. Stay at the terminal, because the site is closed at the second one.
- [ ] Users know that the site is closed for a few minutes.
- [ ] No report export or athlete import is still running.
- [ ] There is room on the disk for the backup: `df -h .`
- [ ] Every program of this app in the Supervisor config has `autorestart=true`. The script stops the workers and Supervisor has to start them again. The default, `unexpected`, does **not** do that.

## 2. Deploy

```bash
./deploy.sh
```

The first time, the server does not have the script yet:

```bash
git fetch origin main
git show origin/main:deploy.sh > /tmp/deploy.sh
bash /tmp/deploy.sh
```

The script checks the server, closes the site, backs up the database and the files to `storage/backups`, gets the new code, installs and builds it, updates the database, the permissions and the list of statuses, moves old photos to private storage, refreshes the caches, restarts the workers and opens the site.

- **"STOPPED"**: a check failed and nothing was changed. Correct it and run the script again.
- **"FAILED at: …"**: the last line says whether the site is open. Correct the problem and run the script again; every step can be repeated.
- **"WARNING"**: the release is live, but this point needs your attention.

## 3. After

- [ ] `sudo supervisorctl status` shows every program as `RUNNING`, with a start time after the release.
- [ ] If PHP does not look for changed files (`opcache.validate_timestamps=0`), reload it: `sudo systemctl reload php8.4-fpm`
- [ ] Log in, then open the dashboard, an athlete with photos, a team, a tournament and a report.
- [ ] Upload a photo and delete it again.
- [ ] Export the medals report. This proves that the worker runs.
- [ ] `sudo -u www-data php artisan schedule:list` shows the attendance job, and Supervisor or cron runs the scheduler.
- [ ] `storage/logs` has no new errors.
- [ ] Copy the new backup to another machine. The script never deletes old backups, so remove those you no longer need.

## 4. Only for the first release of this list (December 2026)

- [ ] The upload limits are at least 20 MB: `upload_max_filesize` and `post_max_size` in PHP, `client_max_body_size` in nginx.
- [ ] The times in the audit log are right. This release moves older entries from UTC to India time, which cannot be undone without the backup.
- [ ] An old photo link under `/storage/` of an athlete's tournament photo no longer opens. The script names every photo it could not move.
- [ ] Decide which roles, besides the admin, may correct the performance updates of external coaches. The new permission is in the role settings.
- [ ] Every tournament has a game level. Then run `sudo -u www-data php artisan points:score` once; without a level, results get 0 points.
- [ ] Try the attendance page of the external coach on a real phone.

## 5. Going back

Everything entered after the release is missing afterwards, so correct small problems with a new release instead.

The backup goes into a new database, so the current one stays as it is. Use the three files of one backup. If the script ran more than once for this release, take the backup of its **first** run; the later ones already hold parts of the new version.

```bash
BACKUP=storage/backups/2026-12-28_101500     # the name without its ending

sudo -u postgres createdb --owner=DB_USER athletic_restored
pg_restore --no-owner -h HOST -p PORT -U DB_USER -d athletic_restored $BACKUP.dump
```

Continue only if this showed no error. Then set `DB_DATABASE=athletic_restored` in `.env` and run:

```bash
sudo -u www-data php artisan down
sudo -u www-data php artisan config:clear
sudo -u www-data php artisan route:clear
git checkout "$(cat $BACKUP.commit)"
sudo tar -xzf $BACKUP-photos.tar.gz           # sudo keeps the owner of the files
composer install --no-dev --optimize-autoloader
npm ci --include=dev && npm run build
sudo -u www-data php artisan optimize
sudo -u www-data php artisan queue:restart
sudo -u www-data php artisan reverb:restart
sudo -u www-data php artisan up
```

Run `git checkout main` before the next release.
