<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\Event;
use App\Models\GameLevel;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\User;
use Database\Seeders\PointSchemeSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function tournamentUser(string ...$permissions): User
{
    $org = Organization::factory()->create();
    $user = User::factory()->create(['organization_id' => $org->id]);

    if (count($permissions) > 0) {
        $role = Role::factory()->create(['organization_id' => $org->id]);
        DB::table('user_role')->insert(['user_id' => $user->id, 'role_id' => $role->id, 'organization_id' => $org->id]);

        foreach ($permissions as $code) {
            $perm = Permission::firstOrCreate(
                ['code' => $code],
                ['group' => explode('.', $code)[0], 'name_hi' => $code, 'name_en' => $code],
            );
            DB::table('role_permission')->insert(['role_id' => $role->id, 'permission_id' => $perm->id]);
        }
    }

    return $user;
}

function makeTournament(User $user): Tournament
{
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );

    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);

    return Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => $session->id,
        'tier_id' => $tier->id,
    ]);
}

function validTournamentPayload(User $user): array
{
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);

    return [
        'name' => 'राष्ट्रीय प्रतियोगिता 2026',
        'session_id' => $session->id,
        'tier_id' => $tier->id,
        'sport_id' => $sport->id,
        'sport_ids' => [$sport->id],
        'venue' => null,
        'date_from' => null,
        'date_to' => null,
    ];
}

// ---------------------------------------------------------------------------
// index
// ---------------------------------------------------------------------------

test('unauthenticated user is redirected from tournaments index', function () {
    $this->get(route('tournaments.index'))->assertRedirect(route('login'));
});

test('user without tournaments.view gets 403 on index', function () {
    $this->actingAs(tournamentUser())->get(route('tournaments.index'))->assertForbidden();
});

test('user with tournaments.view sees index', function () {
    $user = tournamentUser('tournaments.view');

    $this->actingAs($user)
        ->get(route('tournaments.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('tournaments/index')
            ->has('tournaments')
            ->has('sessions')
            ->has('tiers')
            ->has('sports')
        );
});

test('index defaults to current session and exposes listing counts', function () {
    $user = tournamentUser('tournaments.view');
    $org = Organization::findOrFail($user->organization_id);
    $currentSession = SportSession::factory()->create([
        'organization_id' => $org->id,
        'is_current' => true,
    ]);
    $oldSession = SportSession::factory()->create([
        'organization_id' => $org->id,
        'is_current' => false,
    ]);
    $sport = Sport::factory()->create(['organization_id' => $org->id]);
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    $tournament = Tournament::factory()->create([
        'organization_id' => $org->id,
        'session_id' => $currentSession->id,
        'tier_id' => $tier->id,
        'sport_id' => $sport->id,
        'name' => 'Current Session Tournament',
    ]);
    Tournament::factory()->create([
        'organization_id' => $org->id,
        'session_id' => $oldSession->id,
        'tier_id' => $tier->id,
        'name' => 'Old Session Tournament',
    ]);

    $event = Event::factory()->create([
        'tournament_id' => $tournament->id,
        'sport_id' => $sport->id,
    ]);
    $team = Team::factory()->forOrganization($org)->create([
        'session_id' => $currentSession->id,
        'sport_id' => $sport->id,
    ]);
    $firstParticipation = Participation::factory()->create([
        'event_id' => $event->id,
        'member_id' => Member::factory()->create(['organization_id' => $org->id])->id,
        'team_id' => $team->id,
        'session_id' => $currentSession->id,
    ]);
    Participation::factory()->create([
        'event_id' => $event->id,
        'member_id' => Member::factory()->create(['organization_id' => $org->id])->id,
        'team_id' => $team->id,
        'session_id' => $currentSession->id,
    ]);
    Achievement::factory()->create(['participation_id' => $firstParticipation->id]);

    $this->actingAs($user)
        ->get(route('tournaments.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('tournaments/index')
            ->where('selectedSessionId', $currentSession->id)
            ->where('filters.session_id', (string) $currentSession->id)
            ->where('tournaments.total', 1)
            ->where('tournaments.data.0.id', $tournament->id)
            ->where('tournaments.data.0.events_count', 1)
            ->where('tournaments.data.0.participants_count', 2)
            ->where('tournaments.data.0.teams_count', 1)
            ->where('tournaments.data.0.medals_count', 1)
            ->etc()
        );
});

test('index session filter can switch to another session', function () {
    $user = tournamentUser('tournaments.view');
    $org = Organization::findOrFail($user->organization_id);
    $currentSession = SportSession::factory()->create([
        'organization_id' => $org->id,
        'is_current' => true,
    ]);
    $oldSession = SportSession::factory()->create([
        'organization_id' => $org->id,
        'is_current' => false,
    ]);
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    Tournament::factory()->create([
        'organization_id' => $org->id,
        'session_id' => $currentSession->id,
        'tier_id' => $tier->id,
        'name' => 'Current Session Tournament',
    ]);
    $oldTournament = Tournament::factory()->create([
        'organization_id' => $org->id,
        'session_id' => $oldSession->id,
        'tier_id' => $tier->id,
        'name' => 'Old Session Tournament',
    ]);

    $this->actingAs($user)
        ->get(route('tournaments.index', ['filter' => ['session_id' => $oldSession->id]]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('selectedSessionId', $oldSession->id)
            ->where('filters.session_id', (string) $oldSession->id)
            ->where('tournaments.total', 1)
            ->where('tournaments.data.0.id', $oldTournament->id)
            ->etc()
        );
});

test('index only shows tournaments from own org', function () {
    $user = tournamentUser('tournaments.view');
    $other = Organization::factory()->create();
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    Tournament::factory()->create([
        'organization_id' => $other->id,
        'session_id' => SportSession::factory()->create(['organization_id' => $other->id])->id,
        'tier_id' => $tier->id,
    ]);

    $this->actingAs($user)
        ->get(route('tournaments.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('tournaments.total', 0));
});

// ---------------------------------------------------------------------------
// create
// ---------------------------------------------------------------------------

test('unauthenticated user is redirected from tournaments create', function () {
    $this->get(route('tournaments.create'))->assertRedirect(route('login'));
});

test('user without tournaments.create gets 403 on create', function () {
    $this->actingAs(tournamentUser())->get(route('tournaments.create'))->assertForbidden();
});

test('user with tournaments.create sees create form with options', function () {
    $this->actingAs(tournamentUser('tournaments.create'))
        ->get(route('tournaments.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('tournaments/create')
            ->has('sessions')
            ->has('tiers')
            ->has('sports')
        );
});

// ---------------------------------------------------------------------------
// store
// ---------------------------------------------------------------------------

test('user without tournaments.create gets 403 on store', function () {
    $user = tournamentUser();
    $payload = validTournamentPayload($user);

    $this->actingAs($user)
        ->post(route('tournaments.store'), $payload)
        ->assertForbidden();
});

test('store creates tournament and redirects to show', function () {
    $user = tournamentUser('tournaments.create');
    $payload = validTournamentPayload($user);

    $this->actingAs($user)
        ->post(route('tournaments.store'), $payload)
        ->assertRedirect();

    $this->assertDatabaseHas('tournaments', [
        'name' => $payload['name'],
        'organization_id' => $user->organization_id,
    ]);
});

test('store requires name', function () {
    $user = tournamentUser('tournaments.create');
    $payload = validTournamentPayload($user);
    unset($payload['name']);

    $this->actingAs($user)
        ->post(route('tournaments.store'), $payload)
        ->assertSessionHasErrors('name');
});

test('store requires session_id to belong to own org', function () {
    $user = tournamentUser('tournaments.create');
    $payload = validTournamentPayload($user);
    $otherSession = SportSession::factory()->create(['organization_id' => Organization::factory()->create()->id]);
    $payload['session_id'] = $otherSession->id;

    $this->actingAs($user)
        ->post(route('tournaments.store'), $payload)
        ->assertSessionHasErrors('session_id');
});

// ---------------------------------------------------------------------------
// show
// ---------------------------------------------------------------------------

test('unauthenticated user is redirected from tournaments show', function () {
    $tournament = Tournament::factory()->create();
    $this->get(route('tournaments.show', $tournament))->assertRedirect(route('login'));
});

test('user without tournaments.view gets 403 on show', function () {
    $user = tournamentUser();
    $tournament = makeTournament($user);

    $this->actingAs($user)->get(route('tournaments.show', $tournament))->assertForbidden();
});

test('show returns tournament resource in Inertia props', function () {
    $user = tournamentUser('tournaments.view');
    $tournament = makeTournament($user);

    $this->actingAs($user)
        ->get(route('tournaments.show', $tournament))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('tournaments/show')
            ->has('tournament', fn ($t) => $t
                ->has('id')
                ->has('name')
                ->has('venue')
                ->has('date_from')
                ->has('date_to')
                ->etc()
            )
        );
});

test('show counts the events of each sport', function () {
    $user = tournamentUser('tournaments.view');
    $tournament = makeTournament($user);
    [$athletics, $boxing] = Sport::factory()->count(2)->create(['organization_id' => $user->organization_id]);
    Event::factory()->count(2)->create(['tournament_id' => $tournament->id, 'sport_id' => $athletics->id]);
    Event::factory()->create(['tournament_id' => $tournament->id, 'sport_id' => $boxing->id]);

    $this->actingAs($user)
        ->get(route('tournaments.show', $tournament))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where(
            'eventSummary.sports',
            fn ($sports) => collect($sports)->pluck('events_count', 'id')->all() === [
                $athletics->id => 2,
                $boxing->id => 1,
            ],
        ));
});

test('show is 404 for tournament belonging to another org', function () {
    $user = tournamentUser('tournaments.view');
    $other = Organization::factory()->create();
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    $tournament = Tournament::factory()->create([
        'organization_id' => $other->id,
        'session_id' => SportSession::factory()->create(['organization_id' => $other->id])->id,
        'tier_id' => $tier->id,
    ]);

    $this->actingAs($user)->get(route('tournaments.show', $tournament))->assertNotFound();
});

// ---------------------------------------------------------------------------
// edit
// ---------------------------------------------------------------------------

test('unauthenticated user is redirected from tournaments edit', function () {
    $tournament = Tournament::factory()->create();
    $this->get(route('tournaments.edit', $tournament))->assertRedirect(route('login'));
});

test('user without tournaments.update gets 403 on edit', function () {
    $user = tournamentUser();
    $tournament = makeTournament($user);

    $this->actingAs($user)->get(route('tournaments.edit', $tournament))->assertForbidden();
});

test('user with tournaments.update sees edit form', function () {
    $user = tournamentUser('tournaments.update');
    $tournament = makeTournament($user);

    $this->actingAs($user)
        ->get(route('tournaments.edit', $tournament))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('tournaments/edit')
            ->has('tournament')
            ->has('sessions')
            ->has('tiers')
        );
});

// ---------------------------------------------------------------------------
// update
// ---------------------------------------------------------------------------

test('user without tournaments.update gets 403 on update', function () {
    $user = tournamentUser();
    $tournament = makeTournament($user);

    $this->actingAs($user)
        ->patch(route('tournaments.update', $tournament), ['name' => 'नया नाम'])
        ->assertForbidden();
});

test('update patches tournament and redirects to show', function () {
    $user = tournamentUser('tournaments.update');
    $tournament = makeTournament($user);

    $this->actingAs($user)
        ->patch(route('tournaments.update', $tournament), ['name' => 'अद्यतन नाम'])
        ->assertRedirect(route('tournaments.show', $tournament));

    $this->assertDatabaseHas('tournaments', [
        'id' => $tournament->id,
        'name' => 'अद्यतन नाम',
    ]);
});

test('update keeps the main sport while it is still selected', function (): void {
    $user = tournamentUser('tournaments.update');
    $tournament = makeTournament($user);
    [$main, $other] = Sport::factory()->count(2)->create(['organization_id' => $user->organization_id]);
    $tournament->update(['sport_id' => $main->id]);

    $this->actingAs($user)
        ->patch(route('tournaments.update', $tournament), ['sport_ids' => [$other->id, $main->id]])
        ->assertSessionHasNoErrors();

    expect($tournament->refresh()->sport_id)->toBe($main->id);

    $this->actingAs($user)
        ->patch(route('tournaments.update', $tournament), ['sport_ids' => [$other->id]])
        ->assertSessionHasNoErrors();

    expect($tournament->refresh()->sport_id)->toBe($other->id);
});

// ---------------------------------------------------------------------------
// destroy
// ---------------------------------------------------------------------------

test('user without tournaments.delete gets 403 on destroy', function () {
    $user = tournamentUser();
    $tournament = makeTournament($user);

    $this->actingAs($user)
        ->delete(route('tournaments.destroy', $tournament))
        ->assertForbidden();
});

test('destroy soft-deletes tournament and redirects to index', function () {
    $user = tournamentUser('tournaments.delete');
    $tournament = makeTournament($user);

    $this->actingAs($user)
        ->delete(route('tournaments.destroy', $tournament))
        ->assertRedirect(route('tournaments.index'));

    $this->assertSoftDeleted('tournaments', ['id' => $tournament->id]);
});

test('store and update save the game level and reject one from another org', function () {
    $user = tournamentUser('tournaments.create', 'tournaments.update');
    $this->seed(PointSchemeSeeder::class);
    $this->actingAs($user);
    $own = GameLevel::first();
    $foreign = GameLevel::factory()->create(['organization_id' => Organization::factory()->create()->id]);

    $payload = validTournamentPayload($user);
    $this->post(route('tournaments.store'), $payload + ['game_level_id' => $foreign->id])
        ->assertSessionHasErrors('game_level_id');

    $this->post(route('tournaments.store'), $payload + ['game_level_id' => $own->id]);
    $tournament = Tournament::latest('id')->first();
    expect($tournament->game_level_id)->toBe($own->id);

    $this->patch(route('tournaments.update', $tournament), ['game_level_id' => null])->assertSessionHasNoErrors();
    expect($tournament->fresh()->game_level_id)->toBeNull();
});

test('create and edit offer active game levels with the version and points', function () {
    $user = tournamentUser('tournaments.create', 'tournaments.update');
    $this->seed(PointSchemeSeeder::class);

    $this->actingAs($user)->get(route('tournaments.create'))->assertOk()->assertInertia(fn ($page) => $page
        ->has('gameLevels', 6)
        ->where('gameLevels.0.label', fn ($label) => str_ends_with($label, ' · v1'))
        ->where('gameLevels.0.description', 'G100 · S90 · B80 · P70')
        ->where('gameLevels.5.description', 'G50 · S40 · B30 · P20')
        ->missing('competitions'));
});

test('show exposes the tournament game level and the version that applies', function () {
    $user = tournamentUser('tournaments.view');
    $this->seed(PointSchemeSeeder::class);
    $this->actingAs($user);
    $level = GameLevel::first();
    $tournament = makeTournament($user);
    $tournament->update(['game_level_id' => $level->id, 'date_from' => '2026-03-01']);

    $this->get(route('tournaments.show', $tournament))->assertOk()
        ->assertInertia(fn ($page) => $page->where('tournament.game_level.id', $level->id)->where('tournament.game_level.version', 1)->missing('tournament.competition'));
});
