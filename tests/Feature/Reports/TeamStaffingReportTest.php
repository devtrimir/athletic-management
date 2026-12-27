<?php

declare(strict_types=1);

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
use App\Models\Unit;
use App\Services\Reports\TeamStaffingReport;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(fn () => app()->setLocale('en'));

/**
 * A team in a district, without coach, in-charge and players.
 *
 * @param  array<string, mixed>  $values
 */
function emptyTeam(Organization $org, string $name, array $values = []): Team
{
    return Team::factory()->create([
        'organization_id' => $org->id,
        'name' => $name,
        'sport_id' => Sport::factory()->create(['organization_id' => $org->id, 'name' => "Sport of {$name}"])->id,
        'session_id' => SportSession::factory()->create(['organization_id' => $org->id, 'start_year' => 2026])->id,
        'location_type' => 'district',
        'district_id' => District::factory()->create()->id,
        'unit_id' => null,
        'in_charge' => null,
        'is_active' => true,
        ...$values,
    ]);
}

/** @param  array<string, mixed>  $coach */
function assignCoach(Team $team, string $name, string $role = 'HEAD', bool $isCurrent = true, array $coach = []): Coach
{
    $record = Coach::factory()->create(['organization_id' => $team->organization_id, 'full_name' => $name, ...$coach]);
    CoachAssignment::factory()->create(['team_id' => $team->id, 'coach_id' => $record->id, 'role' => $role, 'is_current' => $isCurrent]);

    return $record;
}

function addPlayer(Team $team, string $gender, ?string $leftOn = null): void
{
    $member = Member::factory()->create(['organization_id' => $team->organization_id, 'gender' => $gender]);
    TeamMember::factory()->create(['team_id' => $team->id, 'member_id' => $member->id, 'left_on' => $leftOn]);
}

/**
 * @param  array<string, mixed>  $filters
 * @return list<string> The names of the listed teams, without the total.
 */
function staffingTeams(Organization $org, array $filters = []): array
{
    return app(TeamStaffingReport::class)->run($org->id, $filters)->where('is_total', null)->pluck('name')->all();
}

test('a team shows its current coaches, in-charge and players', function (): void {
    $org = Organization::factory()->create();
    $team = emptyTeam($org, 'Judo A');
    assignCoach($team, 'Head');
    assignCoach($team, 'Second', 'ASSISTANT');
    assignCoach($team, 'First', 'ASSISTANT');
    assignCoach($team, 'Former', 'HEAD', false);
    assignCoach($team, 'Deleted')->delete();
    TeamInchargeAssignment::factory()->create(['team_id' => $team->id, 'full_name' => 'Ravi', 'is_current' => true]);
    addPlayer($team, 'F');
    addPlayer($team, 'M');
    addPlayer($team, 'M');
    addPlayer($team, 'M', '2024-01-01');

    expect(app(TeamStaffingReport::class)->run($org->id, [])->first())->toMatchArray([
        'head_coach' => ['Head'],
        'assistant_coach' => ['First', 'Second'],
        'in_charge' => 'Ravi',
        'women' => 1,
        'men' => 2,
        'players' => 3,
    ]);
});

test('the total adds up the players of the listed teams', function (): void {
    $org = Organization::factory()->create();
    addPlayer(emptyTeam($org, 'Judo A'), 'F');
    addPlayer(emptyTeam($org, 'Karate A'), 'M');

    expect(app(TeamStaffingReport::class)->run($org->id, [])->last())
        ->toBe(['is_total' => true, 'name' => 'Total', 'women' => 1, 'men' => 1, 'players' => 2])
        ->and(app(TeamStaffingReport::class)->run(Organization::factory()->create()->id, []))->toBeEmpty();
});

test('closed, deleted and other organisations\' teams are left out', function (): void {
    $org = Organization::factory()->create();
    emptyTeam($org, 'Active');
    emptyTeam($org, 'Closed', ['is_active' => false]);
    emptyTeam($org, 'Deleted')->delete();
    emptyTeam(Organization::factory()->create(), 'Other');

    expect(staffingTeams($org))->toBe(['Active']);
});

test('teams without a coach or without an in-charge can be found', function (): void {
    $org = Organization::factory()->create();
    assignCoach(emptyTeam($org, 'Coached'), 'Assistant', 'ASSISTANT');
    emptyTeam($org, 'Led', ['in_charge' => 'Typed name']);

    expect(staffingTeams($org, ['status' => TeamStaffingReport::WITHOUT_COACH]))->toBe(['Led'])
        ->and(staffingTeams($org, ['status' => TeamStaffingReport::WITHOUT_IN_CHARGE]))->toBe(['Coached']);
});

test('the filters keep one session, sport, unit or district', function (): void {
    $org = Organization::factory()->create();
    $unit = Unit::factory()->create(['organization_id' => $org->id]);
    $team = emptyTeam($org, 'Judo A', ['location_type' => 'unit', 'unit_id' => $unit->id]);
    emptyTeam($org, 'Karate A');

    foreach ([
        ['session_id' => $team->session_id],
        ['sport_id' => $team->sport_id],
        ['posting' => "unit:{$unit->id}"],
        ['posting' => "district:{$team->district_id}"],
    ] as $filters) {
        expect(staffingTeams($org, $filters))->toBe(['Judo A']);
    }
});

test('the newest session comes first, then the sports in order', function (): void {
    $org = Organization::factory()->create();
    $oldSession = SportSession::factory()->create(['organization_id' => $org->id, 'start_year' => 2020]);
    emptyTeam($org, 'A old', ['session_id' => $oldSession->id]);
    emptyTeam($org, 'C new');
    emptyTeam($org, 'B new');

    expect(staffingTeams($org))->toBe(['B new', 'C new', 'A old']);
});

test('the page offers the filter, and the print names it', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    emptyTeam($user->organization, 'Judo A');
    $filters = ['key' => 'team-staffing', 'status' => 'WITHOUT_COACH'];

    $this->actingAs($user)
        ->get(route('reports.show', $filters))
        ->assertInertia(fn ($page) => $page
            ->where('statuses', ['WITHOUT_COACH', 'WITHOUT_IN_CHARGE'])
            ->where('filters.status', 'WITHOUT_COACH')
            ->where('table.rows.0.cells.head_coach', null)
            ->where('table.totals.players', 0));

    $this->get(route('reports.print', $filters))
        ->assertInertia(fn ($page) => $page->where('filterLines', ['Status: Without coach']));

    $this->get(route('reports.show', ['key' => 'team-staffing', 'status' => 'RETIRED']))->assertSessionHasErrors('status');
});

test('phone numbers need the permission to see that person', function (): void {
    $keys = function (string ...$permissions): array {
        $response = $this->actingAs(rcUser('reports.view', ...$permissions))->get(route('reports.show', 'team-staffing'));

        return array_column($response->inertiaProps('table')['columns'], 'key');
    };

    expect($keys())->not->toContain('coach_mobile', 'in_charge_mobile')
        ->and($keys('coaches.view', 'incharges.view'))->toContain('coach_mobile', 'in_charge_mobile');
});
