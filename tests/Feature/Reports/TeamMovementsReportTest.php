<?php

declare(strict_types=1);

use App\Models\District;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamMemberMovement;
use App\Models\User;
use App\Services\Reports\TeamMovementsReport;
use App\Services\Teams\TeamRosterService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(fn () => app()->setLocale('en'));

/** A team in the same sport and session as the given team, or in new ones. */
function movementTeam(Organization $org, string $name, ?Team $sameSportAs = null): Team
{
    return Team::factory()->create([
        'organization_id' => $org->id,
        'name' => $name,
        'sport_id' => $sameSportAs->sport_id ?? Sport::factory()->create(['organization_id' => $org->id])->id,
        'session_id' => $sameSportAs->session_id ?? SportSession::factory()->create(['organization_id' => $org->id])->id,
    ]);
}

function movementAthlete(Organization $org, string $name, array $values = []): Member
{
    return Member::factory()->create(['organization_id' => $org->id, 'full_name' => $name, 'current_status' => 'ACTIVE', ...$values]);
}

/** @param  array<string, mixed>  $values */
function recordTeamMovement(Team $team, Member $member, string $action, string $date, array $values = []): void
{
    TeamMemberMovement::create([
        'team_id' => $team->id,
        'member_id' => $member->id,
        'session_id' => $team->session_id,
        'action' => $action,
        'role' => 'PLAYER',
        'effective_on' => $date,
        ...$values,
    ]);
}

/**
 * @param  array<string, mixed>  $filters
 * @return list<array{string, string|null, string|null}> Status, team before and team after.
 */
function movementSteps(Organization $org, array $filters = []): array
{
    return app(TeamMovementsReport::class)->run($org->id, $filters)
        ->map(fn (array $row): array => [$row['status'], $row['from_team'], $row['to_team']])
        ->all();
}

test('leaving one team and joining another is one change of team', function (): void {
    $org = Organization::factory()->create();
    $user = User::factory()->create(['organization_id' => $org->id]);
    $this->actingAs($user);
    $old = movementTeam($org, 'Old');
    $new = movementTeam($org, 'New', $old);
    $athlete = movementAthlete($org, 'Athlete');
    $roster = app(TeamRosterService::class);

    $roster->addMembers($old, [$athlete->id], $old->session_id, 'PLAYER', '2026-01-01', $user->id);
    $roster->removeMembers($old, [$athlete->id], $old->session_id, '2026-02-01', 'Posted elsewhere', $user->id);
    $roster->addMembers($new, [$athlete->id], $new->session_id, 'CAPTAIN', '2026-02-03', $user->id);

    $rows = app(TeamMovementsReport::class)->run($org->id, []);

    expect(movementSteps($org))->toBe([['CHANGED_TEAM', 'Old', 'New'], ['JOINED_TEAM', null, 'Old']])
        ->and($rows[0])->toMatchArray(['role' => 'CAPTAIN', 'reason' => 'Posted elsewhere'])
        ->and($rows[0]['effective_on'])->toStartWith('2026-02-03');
});

test('returning to the same team is not a change of team', function (): void {
    $org = Organization::factory()->create();
    $team = movementTeam($org, 'Team');
    $athlete = movementAthlete($org, 'Athlete');
    recordTeamMovement($team, $athlete, 'ADDED', '2026-01-01');
    recordTeamMovement($team, $athlete, 'REMOVED', '2026-02-01');
    recordTeamMovement($team, $athlete, 'ADDED', '2026-03-01');

    expect(movementSteps($org))->toBe([
        ['JOINED_TEAM', null, 'Team'],
        ['LEFT_TEAM', 'Team', null],
        ['JOINED_TEAM', null, 'Team'],
    ]);
});

test('teams of different sports or sessions are not a change of team', function (string $difference): void {
    $org = Organization::factory()->create();
    $old = movementTeam($org, 'Old');
    $new = movementTeam($org, 'New', $old);
    $new->update([$difference => movementTeam($org, 'Other')->{$difference}]);
    $athlete = movementAthlete($org, 'Athlete');
    recordTeamMovement($old, $athlete, 'REMOVED', '2026-02-01');
    recordTeamMovement($new, $athlete, 'ADDED', '2026-03-01');

    expect(movementSteps($org))->toBe([['JOINED_TEAM', null, 'New'], ['LEFT_TEAM', 'Old', null]]);
})->with(['sport_id', 'session_id']);

test('the dates decide the order, also when older movements are recorded later', function (): void {
    $org = Organization::factory()->create();
    $old = movementTeam($org, 'Old');
    $new = movementTeam($org, 'New', $old);
    $athlete = movementAthlete($org, 'Athlete');
    recordTeamMovement($new, $athlete, 'ADDED', '2026-03-01');
    recordTeamMovement($old, $athlete, 'ADDED', '2026-01-01');
    recordTeamMovement($old, $athlete, 'REMOVED', '2026-02-01');

    expect(movementSteps($org))->toBe([['CHANGED_TEAM', 'Old', 'New'], ['JOINED_TEAM', null, 'Old']]);
});

test('a carried forward roster, deleted records and other organisations are left out', function (): void {
    $org = Organization::factory()->create();
    $team = movementTeam($org, 'Team');
    $athlete = movementAthlete($org, 'Athlete');
    recordTeamMovement($team, $athlete, 'CARRIED_FORWARD', '2026-01-01');
    recordTeamMovement($team, $athlete, 'SKIPPED', '2026-01-01');

    $deletedAthlete = movementAthlete($org, 'Deleted');
    recordTeamMovement($team, $deletedAthlete, 'ADDED', '2026-01-01');
    $deletedAthlete->delete();

    $deletedTeam = movementTeam($org, 'Deleted');
    recordTeamMovement($deletedTeam, $athlete, 'ADDED', '2026-01-01');
    $deletedTeam->delete();

    $other = Organization::factory()->create();
    recordTeamMovement(movementTeam($other, 'Other'), movementAthlete($other, 'Stranger'), 'ADDED', '2026-01-01');

    expect(movementSteps($org))->toBe([]);
});

test('the note the app stores for a joining is not shown as a reason', function (): void {
    $org = Organization::factory()->create();
    recordTeamMovement(movementTeam($org, 'Team'), movementAthlete($org, 'Athlete'), 'ADDED', '2026-01-01', ['reason' => 'Note']);

    expect(app(TeamMovementsReport::class)->run($org->id, [])[0]['reason'])->toBeNull();
});

test('the filters narrow the list and keep a change of team whole', function (): void {
    $org = Organization::factory()->create();
    $old = movementTeam($org, 'Old');
    $new = movementTeam($org, 'New', $old);
    $district = District::factory()->create();
    $athlete = movementAthlete($org, 'Amit Kumar', ['pno' => '1001', 'posting_district_id' => $district->id]);
    recordTeamMovement($old, $athlete, 'REMOVED', '2026-02-01');
    recordTeamMovement($new, $athlete, 'ADDED', '2026-03-01');
    recordTeamMovement(movementTeam($org, 'Third'), movementAthlete($org, 'Ravi Singh', ['pno' => '2002']), 'ADDED', '2026-05-01');

    $matching = [
        ['session_id' => $old->session_id],
        ['sport_id' => $old->sport_id],
        ['team_id' => $old->id],
        ['team_id' => $new->id],
        ['status' => 'CHANGED_TEAM'],
        ['posting' => "district:{$district->id}"],
        ['member_name' => 'Amit'],
        ['pno' => '100'],
        ['from_date' => '2026-03-01', 'to_date' => '2026-03-01'],
    ];

    foreach ($matching as $filters) {
        expect(movementSteps($org, $filters))->toBe([['CHANGED_TEAM', 'Old', 'New']]);
    }

    expect(movementSteps($org, ['status' => 'LEFT_TEAM']))->toBe([]);
});

test('the page offers the filters, and the print names the chosen ones', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    $team = movementTeam($user->organization, 'Judo A');
    recordTeamMovement($team, movementAthlete($user->organization, 'Athlete'), 'ADDED', '2026-01-31');
    $filters = ['key' => 'team-movements', 'team_id' => $team->id, 'status' => 'JOINED_TEAM', 'to_date' => '2026-01-31'];

    $this->actingAs($user)
        ->get(route('reports.show', $filters))
        ->assertInertia(fn ($page) => $page
            ->where('statuses', TeamMovementsReport::STATUSES)
            ->has('teams', 1)
            ->has('table.rows', 1)
            ->where('table.rows.0.cells.effective_on', '31/01/2026')
            ->where('table.rows.0.cells.status', 'Joined')
            ->where('table.rows.0.cells.to_team', 'Judo A'));

    $this->get(route('reports.print', $filters))
        ->assertInertia(fn ($page) => $page->where('filterLines', ['Team: Judo A', 'Status: Joined', 'Date: … – 31/01/2026']));

    $this->get(route('reports.show', ['key' => 'team-movements', 'status' => 'RETIRED']))->assertSessionHasErrors('status');
});
