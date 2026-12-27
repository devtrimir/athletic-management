<?php

declare(strict_types=1);

use App\Exports\MedalsReportWorkbookExport;
use App\Models\Event;
use App\Models\Organization;
use App\Models\Permission;
use App\Models\Role;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Tournament;
use App\Models\TournamentTier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Facades\Excel;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function medalsPageUser(string ...$permissions): User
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

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

test('unauthenticated request redirects to login', function (): void {
    $response = $this->get(route('reports.medals'));

    $response->assertRedirect(route('login'));
});

test('user without reports.view gets 403', function (): void {
    $user = medalsPageUser();

    $response = $this->actingAs($user)->get(route('reports.medals'));

    $response->assertForbidden();
});

test('user with reports.view gets 200 with correct Inertia component', function (): void {
    $user = medalsPageUser('reports.view');

    $response = $this->actingAs($user)->get(route('reports.medals'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page->component('reports/medals'));
});

test('page props include report reference data without preloading tournaments or events', function (): void {
    $user = medalsPageUser('reports.view');

    $session = SportSession::factory()->create(['organization_id' => $user->organization_id, 'name' => '2024-25']);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $tier = TournamentTier::firstOrCreate(
        ['code' => 'NATIONAL'],
        ['label_hi' => 'राष्ट्रीय', 'label_en' => 'National', 'weight' => 80],
    );
    $tournament = Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => $session->id,
        'sport_id' => $sport->id,
        'tier_id' => $tier->id,
    ]);
    Event::factory()->create(['tournament_id' => $tournament->id, 'sport_id' => $sport->id]);

    $response = $this->actingAs($user)->get(route('reports.medals'));

    $response->assertInertia(fn ($page) => $page
        ->component('reports/medals')
        ->has('sessions', 1)
        ->has('sports', 1)
        ->has('tiers')
        ->missing('tournaments')
        ->missing('events')
    );
});

test('tournament search requires an applied year or session filter', function (): void {
    $user = medalsPageUser('reports.view');

    Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'name' => 'National Games',
        'date_from' => '2026-01-10',
    ]);

    $response = $this->actingAs($user)
        ->getJson(route('v1.search.tournaments', ['q' => 'National']))
        ->assertOk();

    expect($response->json('data'))->toBe([]);
});

test('tournament search is scoped by organisation and applied year', function (): void {
    $user = medalsPageUser('reports.view');
    $otherOrg = Organization::factory()->create();

    $match = Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'name' => 'National Police Games',
        'date_from' => '2026-01-10',
    ]);
    Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'name' => 'National Old Games',
        'date_from' => '2025-01-10',
    ]);
    Tournament::factory()->create([
        'organization_id' => $otherOrg->id,
        'name' => 'National Police Games',
        'date_from' => '2026-01-10',
    ]);

    $response = $this->actingAs($user)
        ->getJson(route('v1.search.tournaments', [
            'q' => 'Police',
            'year_from' => 2026,
            'year_to' => 2026,
        ]))
        ->assertOk();

    expect($response->json('data'))->toHaveCount(1);
    expect($response->json('data.0.id'))->toBe($match->id);
});

test('tournament search is scoped by applied session', function (): void {
    $user = medalsPageUser('reports.view');
    $session = SportSession::factory()->create(['organization_id' => $user->organization_id]);
    $otherSession = SportSession::factory()->create(['organization_id' => $user->organization_id]);

    $match = Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => $session->id,
        'name' => 'Session Police Games',
        'date_from' => '2026-01-10',
    ]);
    Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'session_id' => $otherSession->id,
        'name' => 'Session Police Games',
        'date_from' => '2026-01-10',
    ]);

    $response = $this->actingAs($user)
        ->getJson(route('v1.search.tournaments', [
            'q' => 'Police',
            'session_ids' => [$session->id],
        ]))
        ->assertOk();

    expect($response->json('data'))->toHaveCount(1);
    expect($response->json('data.0.id'))->toBe($match->id);
});

test('event search requires sport or tournament context', function (): void {
    $user = medalsPageUser('reports.view');

    $response = $this->actingAs($user)
        ->getJson(route('v1.search.events', ['q' => 'Final']))
        ->assertOk();

    expect($response->json('data'))->toBe([]);
});

test('event search is scoped by tournament sport year and organisation', function (): void {
    $user = medalsPageUser('reports.view');
    $otherOrg = Organization::factory()->create();
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $otherSport = Sport::factory()->create(['organization_id' => $user->organization_id]);
    $tournament = Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $sport->id,
        'date_from' => '2026-01-10',
    ]);
    $match = Event::factory()->create([
        'tournament_id' => $tournament->id,
        'sport_id' => $sport->id,
        'name' => 'Freestyle Final',
    ]);
    Event::factory()->create([
        'tournament_id' => $tournament->id,
        'sport_id' => $otherSport->id,
        'name' => 'Freestyle Final',
    ]);
    $oldTournament = Tournament::factory()->create([
        'organization_id' => $user->organization_id,
        'sport_id' => $sport->id,
        'date_from' => '2025-01-10',
    ]);
    Event::factory()->create([
        'tournament_id' => $oldTournament->id,
        'sport_id' => $sport->id,
        'name' => 'Freestyle Final',
    ]);
    $otherTournament = Tournament::factory()->create([
        'organization_id' => $otherOrg->id,
        'date_from' => '2026-01-10',
    ]);
    Event::factory()->create([
        'tournament_id' => $otherTournament->id,
        'sport_id' => $sport->id,
        'name' => 'Freestyle Final',
    ]);

    $response = $this->actingAs($user)
        ->getJson(route('v1.search.events', [
            'q' => 'Final',
            'tournament_ids' => [$tournament->id],
            'sport_ids' => [$sport->id],
            'year_from' => 2026,
            'year_to' => 2026,
        ]))
        ->assertOk();

    expect($response->json('data'))->toHaveCount(1);
    expect($response->json('data.0.id'))->toBe($match->id);
});

test('medals page does not auto-apply the current session filter', function (): void {
    $user = medalsPageUser('reports.view');

    SportSession::factory()->create([
        'organization_id' => $user->organization_id,
        'is_current' => true,
    ]);
    SportSession::factory()->create([
        'organization_id' => $user->organization_id,
        'is_current' => false,
    ]);

    $response = $this->actingAs($user)->get(route('reports.medals'));

    $response->assertInertia(fn ($page) => $page
        ->component('reports/medals')
        ->where('defaultSessionId', null)
        ->where('defaultYearFrom', null)
        ->where('defaultYearTo', null)
    );
});

test('defaultSessionId is null when no current session', function (): void {
    $user = medalsPageUser('reports.view');

    SportSession::factory()->create([
        'organization_id' => $user->organization_id,
        'is_current' => false,
    ]);

    $response = $this->actingAs($user)->get(route('reports.medals'));

    $response->assertInertia(fn ($page) => $page
        ->component('reports/medals')
        ->where('defaultSessionId', null)
    );
});

test('sessions are scoped to the authenticated user organisation', function (): void {
    $user = medalsPageUser('reports.view');

    SportSession::factory()->create(['organization_id' => $user->organization_id]);

    $otherOrg = Organization::factory()->create();
    SportSession::factory()->create(['organization_id' => $otherOrg->id]);

    $response = $this->actingAs($user)->get(route('reports.medals'));

    $response->assertInertia(fn ($page) => $page
        ->component('reports/medals')
        ->has('sessions', 1)
    );
});

test('the page names the tournament and event of the address', function (): void {
    $user = medalsPageUser('reports.view');
    $tournament = Tournament::factory()->create(['organization_id' => $user->organization_id]);
    $event = Event::factory()->forTournament($tournament)->create();
    $foreignTournament = Tournament::factory()->create();
    $foreignEvent = Event::factory()->forTournament($foreignTournament)->create();

    $this->actingAs($user)
        ->get(route('reports.medals', ['tournament_ids' => [$tournament->id], 'event_ids' => [$event->id]]))
        ->assertInertia(fn ($page) => $page
            ->where('linkedTournament.name', $tournament->name)
            ->where('linkedEvent.name', $event->name));

    $this->actingAs($user)
        ->get(route('reports.medals.detail', ['tournament_ids' => [$foreignTournament->id], 'event_ids' => [$foreignEvent->id]]))
        ->assertInertia(fn ($page) => $page
            ->where('linkedTournament', null)
            ->where('linkedEvent', null));

    $this->actingAs($user)
        ->get(route('reports.medals'))
        ->assertInertia(fn ($page) => $page->where('linkedTournament', null)->where('linkedEvent', null));
});

test('the page names the columns of both tabs', function (): void {
    $user = medalsPageUser('reports.view');
    $user->update(['locale' => 'hi']);

    $this->actingAs($user)
        ->get(route('reports.medals'))
        ->assertInertia(fn ($page) => $page
            ->where('columns.tally.0', ['key' => 'tier', 'label' => 'स्तर', 'group' => null, 'required' => true, 'hiddenByDefault' => false, 'type' => null, 'shared' => false])
            ->where('columns.detail.0.key', 'medal')
            ->where('columns.detail.0.shared', true));
});

test('the print has both tables, the chosen columns and the names of the filters', function (): void {
    $user = medalsPageUser('reports.view');
    $user->update(['locale' => 'en']);
    $sport = Sport::factory()->create(['organization_id' => $user->organization_id, 'name' => 'Judo']);
    $foreignSport = Sport::factory()->create(['name' => 'Karate']);

    $this->actingAs($user)
        ->get(route('reports.medals.print', [
            'tab' => 'detail',
            'columns' => ['venue', 'member', 'medal'],
            'sport_ids' => [$sport->id, $foreignSport->id],
            'medal_types' => ['GOLD', 'SILVER'],
            'genders' => ['F'],
            'year_from' => 2025,
            'has_remarks' => 1,
            'event_types' => ['team'],
        ]))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('reports/medals/print')
            ->where('tab', 'detail')
            ->has('tables.tally.rows')
            ->has('tables.detail.rows')
            // The tally has none of the chosen columns, so it keeps its default ones.
            ->where('chosenColumns', ['tier', 'GOLD', 'SILVER', 'BRONZE', 'MERIT', 'total', 'display_only', 'medal', 'member', 'venue'])
            ->where('filterLines', ['Year: 2025 – …', 'Sport: Judo', 'Medal: Gold, Silver', 'Gender: Female', 'Event type: Team', 'Remarks: With remarks']));
});

test('the excel file has the open tab with the chosen columns', function (string $tab, string $fileName, array $headings): void {
    Excel::fake();
    $user = medalsPageUser('reports.view');
    $user->update(['locale' => 'hi']);

    $this->actingAs($user)
        ->get(route('reports.medals.export', ['tab' => $tab, 'columns' => ['tier', 'GOLD', 'member', 'medal']]))
        ->assertOk();

    Excel::assertDownloaded(
        $fileName.'-'.now()->format('Y-m-d').'.xlsx',
        fn (MedalsReportWorkbookExport $export): bool => count($export->sheets()) === 1
            && $export->sheets()[0]->headings()[3] === $headings,
    );
})->with([
    ['tally', 'medal-tally', ['क्र. सं.', 'स्तर', 'स्वर्ण']],
    ['detail', 'medal-details', ['क्र. सं.', 'पदक', 'खिलाड़ी']],
]);

test('the excel file needs the permission', function (): void {
    $this->actingAs(medalsPageUser())->get(route('reports.medals.export'))->assertForbidden();
});
