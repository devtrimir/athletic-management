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
use App\Services\Reports\MissingDetailsReport;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(fn () => app()->setLocale('en'));

/**
 * An athlete with every detail filled in, apart from the given values.
 *
 * @param  array<string, mixed>  $values
 */
function completeAthlete(Organization $org, array $values = []): Member
{
    $member = Member::factory()->create([
        'organization_id' => $org->id,
        'pno' => fake()->unique()->numerify('##########'),
        'photo_path' => 'photo.jpg',
        'father_name' => 'Father',
        'dob' => '1995-04-01',
        'joining_date' => '2021-06-09',
        'mobile' => '9999999999',
        'rank' => 'CONSTABLE',
        'blood_group' => 'A+',
        'other_home_district' => 'Patna',
        'current_unit_id' => Unit::factory()->create(['organization_id' => $org->id])->id,
        ...$values,
    ]);
    $member->playableSports()->attach(Sport::factory()->create(['organization_id' => $org->id])->id);
    TeamMember::factory()->create(['member_id' => $member->id, 'team_id' => currentTeam($org)->id]);

    return $member;
}

/**
 * Without a logged-in user, the models find no records of any organisation.
 *
 * @param  array<string, mixed>  $values
 */
function currentTeam(Organization $org, array $values = []): Team
{
    $session = SportSession::withoutGlobalScopes()->where('organization_id', $org->id)->where('is_current', true)->first()
        ?? SportSession::factory()->create(['organization_id' => $org->id, 'is_current' => true]);

    return Team::factory()->forOrganization($org)->create(['session_id' => $session->id, 'in_charge' => null, ...$values]);
}

/** @return list<array<string, mixed>> */
function missingDetails(Organization $org, string $groupBy, ?string $detail = null): array
{
    return app(MissingDetailsReport::class)->run($org->id, ['group_by' => $groupBy, 'detail' => $detail])->all();
}

test('a complete athlete is not listed', function (): void {
    $org = Organization::factory()->create();
    completeAthlete($org);

    expect(missingDetails($org, 'athletes'))->toBe([]);
});

test('impossible joining dates are flagged', function (string $joined, ?string $born, string $message): void {
    $org = Organization::factory()->create();
    completeAthlete($org, ['joining_date' => $joined, 'dob' => $born ?? '1995-04-01']);

    expect(missingDetails($org, 'athletes', MissingDetailsReport::WRONG_JOINING_DATE))->toHaveCount(1)
        ->and(missingDetails($org, 'athletes')[0]['wrong'])->toBe($message);
})->with([
    'year typed with two digits' => ['0021-06-09', null, 'Joining date 09/06/0021 is not possible'],
    'in the future' => ['2999-01-01', null, 'Joining date 01/01/2999 is not possible'],
    'one day before the age of 18' => ['2013-03-31', null, 'Joining date 31/03/2013 is before the age of 18'],
    'soon after the birth' => ['2003-07-28', '2002-09-05', 'Joining date 28/07/2003 is before the age of 18'],
]);

test('joining on the eighteenth birthday is right', function (): void {
    $org = Organization::factory()->create();
    completeAthlete($org, ['joining_date' => '2013-04-01']);

    expect(missingDetails($org, 'athletes'))->toBe([]);
});

test('wrong dates come first, then the athletes with the most gaps', function (): void {
    $org = Organization::factory()->create();
    completeAthlete($org, ['full_name' => 'One gap', 'photo_path' => null]);
    completeAthlete($org, ['full_name' => 'Two gaps', 'photo_path' => null, 'blood_group' => null]);
    completeAthlete($org, ['full_name' => 'Too young', 'joining_date' => '2012-01-01', 'photo_path' => null]);
    completeAthlete($org, ['full_name' => 'Impossible', 'joining_date' => '0021-06-09']);

    $rows = missingDetails($org, 'athletes');

    expect(array_column($rows, 'name'))->toBe(['Impossible', 'Too young', 'Two gaps', 'One gap'])
        ->and($rows[2]['missing'])->toBe(['Photo', 'Blood group'])
        ->and(array_column(missingDetails($org, 'athletes', 'blood_group'), 'name'))->toBe(['Two gaps']);
});

test('an athlete who left the team, or whose team is closed, has no team', function (): void {
    $org = Organization::factory()->create();
    TeamMember::query()->where('member_id', completeAthlete($org)->id)->update(['left_on' => '2024-01-01']);
    $closedTeamId = TeamMember::query()->where('member_id', completeAthlete($org)->id)->value('team_id');
    Team::withoutGlobalScopes()->whereKey($closedTeamId)->update(['is_active' => false]);

    expect(array_column(missingDetails($org, 'athletes'), 'missing'))->toBe([['Team'], ['Team']]);
});

test('inactive athletes are checked too, but need no team', function (): void {
    $org = Organization::factory()->create();
    $inactive = completeAthlete($org, ['full_name' => 'Inactive', 'photo_path' => null, 'pno' => '9001', 'current_status' => 'INACTIVE']);
    TeamMember::query()->where('member_id', $inactive->id)->update(['left_on' => '2024-01-01']);
    completeAthlete($org, ['full_name' => 'Active', 'photo_path' => null, 'pno' => '7002']);
    $names = fn (array $filters): array => array_column(
        app(MissingDetailsReport::class)->run($org->id, ['group_by' => 'athletes', ...$filters])->all(),
        'missing',
        'name',
    );

    expect($names([]))->toBe(['Active' => ['Photo'], 'Inactive' => ['Photo']])
        ->and($names(['player_status' => 'INACTIVE']))->toHaveKeys(['Inactive'])->toHaveCount(1)
        ->and($names(['member_name' => 'inact']))->toHaveCount(1)
        ->and($names(['member_name' => '700']))->toHaveKeys(['Active'])->toHaveCount(1);
});

test('only athletes of the own organisation who have not left are checked', function (): void {
    $org = Organization::factory()->create();
    completeAthlete($org, ['photo_path' => null, 'current_status' => 'RESIGNED']);
    completeAthlete($org, ['photo_path' => null])->delete();
    completeAthlete(Organization::factory()->create(), ['photo_path' => null]);

    expect(missingDetails($org, 'athletes'))->toBe([]);
});

test('a coach needs a sport and a current team', function (): void {
    $org = Organization::factory()->create();
    $values = [
        'organization_id' => $org->id, 'pno' => '1234567890', 'photo_path' => 'photo.jpg', 'mobile' => '9999999999',
        'date_of_birth' => '1980-01-01', 'coach_status' => 'ACTIVE', 'blood_group' => 'A+',
        'district_id' => District::factory()->create()->id,
    ];
    $coach = Coach::factory()->create($values);
    Coach::factory()->create([...$values, 'pno' => '1234567891', 'coach_status' => 'RETIRED']);

    expect(array_column(missingDetails($org, 'coaches'), 'missing'))->toBe([['Rank', 'Sport', 'Team']]);

    CoachAssignment::factory()->create(['coach_id' => $coach->id, 'team_id' => currentTeam($org)->id, 'is_current' => true]);
    $coach->sports()->attach(Sport::factory()->create(['organization_id' => $org->id])->id);

    expect(array_column(missingDetails($org, 'coaches'), 'missing'))->toBe([['Rank']]);
});

test('teams without coach, in-charge or players are listed', function (): void {
    $org = Organization::factory()->create();
    $team = currentTeam($org);
    currentTeam($org, ['is_active' => false]);

    expect(array_column(missingDetails($org, 'teams'), 'missing'))->toBe([['Coach', 'In-charge', 'Players']]);

    TeamInchargeAssignment::factory()->create(['team_id' => $team->id, 'is_current' => true]);
    TeamMember::factory()->create(['team_id' => $team->id, 'session_id' => $team->session_id]);
    $coach = Coach::factory()->create(['organization_id' => $org->id]);
    CoachAssignment::factory()->create(['team_id' => $team->id, 'session_id' => $team->session_id, 'coach_id' => $coach->id, 'is_current' => true]);

    expect(missingDetails($org, 'teams'))->toBe([]);

    $coach->delete();

    expect(array_column(missingDetails($org, 'teams'), 'missing'))->toBe([['Coach']]);
});

test('the page counts each problem and links to the edit page', function (): void {
    $user = rcUser('reports.view', 'members.update');
    $user->update(['locale' => 'en']);
    $member = completeAthlete($user->organization, ['joining_date' => '0021-06-09', 'photo_path' => null]);

    $this->actingAs($user)
        ->get(route('reports.show', 'missing-details'))
        ->assertInertia(fn ($page) => $page
            ->where('filters.group_by', 'athletes')
            ->where('details', [
                ['value' => 'wrong_joining_date', 'label' => 'Wrong joining date (1)'],
                ['value' => 'photo', 'label' => 'Photo (1)'],
            ])
            ->where('table.rows.0.cells.edit', "/members/{$member->id}/edit"));

    $this->actingAs($user)
        ->get(route('reports.print', ['key' => 'missing-details', 'detail' => 'photo']))
        ->assertInertia(fn ($page) => $page
            ->where('filterLines', ['List: Athletes', 'Problem: Photo'])
            ->where('chosenColumns', ['name', 'pno', 'posting', 'player_status', 'wrong', 'missing']));
});

test('the edit link needs the permission to edit', function (): void {
    $this->actingAs(rcUser('reports.view'))
        ->get(route('reports.show', 'missing-details'))
        ->assertInertia(fn ($page) => $page
            ->where('table.columns', fn ($columns): bool => ! $columns->contains('key', 'edit')));
});

test('a detail of another tab is refused', function (): void {
    $this->actingAs(rcUser('reports.view'))
        ->getJson(route('reports.show', ['key' => 'missing-details', 'group_by' => 'teams', 'detail' => 'photo']))
        ->assertUnprocessable();
});
