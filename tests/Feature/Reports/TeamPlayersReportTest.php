<?php

declare(strict_types=1);

use App\Exports\ReportExport;
use App\Models\Coach;
use App\Models\CoachAssignment;
use App\Models\District;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\Team;
use App\Models\TeamInchargeAssignment;
use App\Models\TeamMember;
use App\Models\User;
use App\Services\Reports\TeamPlayersReport;
use App\Services\Teams\TeamSessionClosureService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Maatwebsite\Excel\Facades\Excel;

uses(RefreshDatabase::class);

beforeEach(fn () => app()->setLocale('en'));

/** A team posted in a district, which has no unit. */
function districtTeam(Organization $org, string $name): Team
{
    return Team::factory()->create([
        'organization_id' => $org->id,
        'name' => $name,
        'sport_id' => Sport::factory()->create(['organization_id' => $org->id, 'name' => "Sport of {$name}"])->id,
        'session_id' => SportSession::factory()->create(['organization_id' => $org->id, 'name' => "Session of {$name}", 'start_year' => 2026])->id,
        'location_type' => 'district',
        'district_id' => District::factory()->create()->id,
        'unit_id' => null,
        'in_charge' => null,
    ]);
}

/**
 * @param  array<string, mixed>  $membership
 * @param  array<string, mixed>  $athlete
 */
function teamPlayer(Team $team, string $name, array $membership = [], array $athlete = []): Member
{
    $member = Member::factory()->create(['organization_id' => $team->organization_id, 'full_name' => $name, ...$athlete]);
    TeamMember::factory()->create(['team_id' => $team->id, 'member_id' => $member->id, 'role' => 'PLAYER', 'session_id' => $team->session_id, 'left_on' => null, ...$membership]);

    return $member;
}

/**
 * @param  array<string, mixed>  $filters
 * @return list<string>
 */
function rosterNames(Organization $org, array $filters = []): array
{
    return app(TeamPlayersReport::class)->run($org->id, $filters)->pluck('name')->all();
}

function teamPlayersReportUser(): User
{
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);

    return $user;
}

test('each player of a team in a district has a row, the captain first', function (): void {
    $org = Organization::factory()->create();
    $team = districtTeam($org, 'Judo A');
    teamPlayer($team, 'Reserve', ['role' => 'RESERVE']);
    teamPlayer($team, 'B player');
    teamPlayer($team, 'A player');
    teamPlayer($team, 'Captain', ['role' => 'CAPTAIN']);

    expect(rosterNames($org))->toBe(['Captain', 'A player', 'B player', 'Reserve']);
});

test('hindi names are in alphabetical order, however many words they have', function (): void {
    $org = Organization::factory()->create();
    $team = districtTeam($org, 'Judo A');
    array_map(fn (string $name): Member => teamPlayer($team, $name), ['राघव', 'अनुराग पटेल', 'टीना', 'अभय नारायण यादव', 'अजीत']);

    expect(rosterNames($org))->toBe(['अजीत', 'अनुराग पटेल', 'अभय नारायण यादव', 'टीना', 'राघव']);
});

test('only current players of the own organisation are listed', function (): void {
    $org = Organization::factory()->create();
    $team = districtTeam($org, 'Judo A');
    teamPlayer($team, 'Current');
    teamPlayer($team, 'Left', ['left_on' => '2024-01-01']);
    teamPlayer($team, 'Deleted')->delete();
    teamPlayer(districtTeam(Organization::factory()->create(), 'Other'), 'Stranger');

    expect(rosterNames($org))->toBe(['Current']);
});

test('the heading names the coaches, the head coach first, and the in-charge', function (): void {
    $org = Organization::factory()->create();
    $team = districtTeam($org, 'Judo A');
    teamPlayer($team, 'Player');
    $coach = fn (string $name, string $role, bool $isCurrent = true) => CoachAssignment::factory()->create([
        'team_id' => $team->id,
        'session_id' => $team->session_id,
        'coach_id' => Coach::factory()->create(['organization_id' => $org->id, 'full_name' => $name])->id,
        'role' => $role,
        'is_current' => $isCurrent,
    ]);
    $coach('Assistant', 'ASSISTANT');
    $coach('Head', 'HEAD');
    $coach('Former', 'HEAD', false);

    $heading = fn (): string => app(TeamPlayersReport::class)->run($org->id, [])->first()['section'];

    expect($heading())->toBe('Judo A  ·  Sport of Judo A  ·  Session of Judo A  ·  Coach: Head, Assistant  ·  In-charge: -');

    TeamInchargeAssignment::factory()->create(['team_id' => $team->id, 'full_name' => 'Ravi', 'is_current' => true]);

    expect($heading())->toEndWith('In-charge: Ravi');
});

test('the filters keep one team, sport, session or posting', function (): void {
    $org = Organization::factory()->create();
    $district = District::factory()->create();
    $judo = districtTeam($org, 'Judo A');
    teamPlayer($judo, 'Judoka', [], ['posting_district_id' => $district->id]);
    teamPlayer(districtTeam($org, 'Karate A'), 'Karateka');

    foreach ([['team_id' => $judo->id], ['sport_id' => $judo->sport_id], ['session_id' => $judo->session_id], ['posting' => "district:{$district->id}"]] as $filters) {
        expect(rosterNames($org, $filters))->toBe(['Judoka']);
    }
});

test('a closed session keeps its players, who are inactive now', function (): void {
    $org = Organization::factory()->create();
    $team = districtTeam($org, 'Judo A');
    teamPlayer($team, 'Closed with the team');
    teamPlayer($team, 'Left before', ['left_on' => '2026-01-01']);
    teamPlayer(districtTeam($org, 'Karate A'), 'Still playing');

    app(TeamSessionClosureService::class)->closeSession($team, $team->session_id, '2026-03-31', 'End of the session', User::factory()->create()->id);

    $statuses = app(TeamPlayersReport::class)->run($org->id, [])->pluck('player_status', 'name')->all();

    expect($statuses)->toBe(['Closed with the team' => 'INACTIVE', 'Still playing' => 'ACTIVE'])
        ->and(rosterNames($org, ['player_status' => 'INACTIVE']))->toBe(['Closed with the team'])
        ->and(rosterNames($org, ['player_status' => 'ACTIVE']))->toBe(['Still playing']);
});

test('a team that goes on in a new session has a roster for each session', function (): void {
    $org = Organization::factory()->create();
    $team = districtTeam($org, 'Judo A');
    $player = teamPlayer($team, 'Player');
    $next = SportSession::factory()->create(['organization_id' => $org->id, 'name' => 'Next session', 'start_year' => 2027]);
    TeamMember::factory()->create(['team_id' => $team->id, 'member_id' => $player->id, 'session_id' => $next->id]);

    expect(app(TeamPlayersReport::class)->run($org->id, [])->pluck('session')->all())->toBe(['Next session', 'Session of Judo A'])
        ->and(rosterNames($org, ['session_id' => $next->id]))->toBe(['Player']);
});

test('the search finds a player by the Hindi name, the Latin name or the PNO', function (string $search): void {
    $org = Organization::factory()->create();
    $team = districtTeam($org, 'Judo A');
    teamPlayer($team, 'बरखा सोनकर', [], ['full_name_normalized' => 'Barkha Sonkar', 'pno' => '9001']);
    teamPlayer($team, 'मंगत राम', [], ['full_name_normalized' => 'Mangat Ram', 'pno' => '7002']);

    expect(rosterNames($org, ['member_name' => $search]))->toBe(['बरखा सोनकर']);
})->with(['बरखा', 'barkha', '900']);

test('the numbers start again for each team, on the page and in the excel file', function (): void {
    Excel::fake();
    $user = teamPlayersReportUser();
    $judo = districtTeam($user->organization, 'Judo A');
    teamPlayer($judo, 'A');
    teamPlayer($judo, 'B');
    teamPlayer(districtTeam($user->organization, 'Karate A'), 'C');

    $this->actingAs($user)
        ->get(route('reports.show', 'team-roster'))
        ->assertInertia(fn ($page) => $page
            ->has('teams', 2)
            ->where('table.rows', fn ($rows): bool => $rows->pluck('number')->all() === [1, 2, 1]
                && $rows->pluck('id')->all() === [1, 2, 3]
                && $rows[0]['cells']['role'] === 'Player'));

    $this->get(route('reports.export', ['key' => 'team-roster', 'format' => 'xlsx', 'columns' => ['name']]))->assertOk();

    Excel::assertDownloaded('team-roster-'.now()->format('Y-m-d').'.xlsx', function (ReportExport $export): bool {
        $rows = $export->collection()->all();

        return array_slice($rows, 1, 2) === [[1, 'A'], [2, 'B']]
            && str_starts_with($rows[0][0], 'Judo A')
            && str_starts_with($rows[3][0], 'Karate A')
            && $rows[4] === [1, 'C']
            // The headings of the teams are not merged: thousands of merged rows took minutes to save.
            && $export->mergeRanges() === ['A1:B1', 'A2:B2', 'A3:B3']
            // So they do not make the column of the numbers as wide as they are.
            && $export->columnWidths() === ['A' => 8];
    });
});

test('the print names the chosen team', function (): void {
    $user = teamPlayersReportUser();
    $team = districtTeam($user->organization, 'Judo A');
    teamPlayer($team, 'A');

    $this->actingAs($user)
        ->get(route('reports.print', ['key' => 'team-roster', 'team_id' => $team->id]))
        ->assertInertia(fn ($page) => $page
            ->where('filterLines', ['Team: Judo A'])
            ->where('chosenColumns', ['name', 'pno', 'rank', 'player_status', 'role', 'posting']));
});
