<?php

declare(strict_types=1);

use App\Models\District;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Rank;
use App\Models\Sport;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\Unit;
use App\Models\User;
use App\Services\Reports\StrengthReport;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Collection;

uses(RefreshDatabase::class);

/** @param  array<string, mixed>  $values */
function strengthMember(Organization $org, array $values = []): Member
{
    return Member::factory()->create([
        'organization_id' => $org->id,
        'gender' => 'M',
        'player_category' => 'SPORTS_QUOTA',
        'player_level' => 'NATIONAL',
        'rank' => null,
        ...$values,
    ]);
}

/**
 * @param  array<string, mixed>  $filters
 * @return Collection<string, array<string, mixed>> Rows by their name; the total is the last one.
 */
function strengthRows(Organization $org, string $groupBy, array $filters = []): Collection
{
    return app(StrengthReport::class)->run($org->id, ['group_by' => $groupBy, ...$filters])->keyBy('name');
}

/** @return array{0: User, 1: Organization} */
function strengthUser(): array
{
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);

    return [$user, $user->organization];
}

test('athletes are counted at their unit or in their district', function (): void {
    $org = Organization::factory()->create();
    $unit = Unit::factory()->create(['organization_id' => $org->id, 'name' => 'Zebra Battalion']);
    $district = District::factory()->create(['name' => 'Agra']);
    strengthMember($org, ['current_unit_id' => $unit->id, 'gender' => 'F']);
    strengthMember($org, ['posting_district_id' => $district->id, 'player_category' => 'GD']);
    strengthMember($org, ['posting_district_id' => $district->id, 'player_level' => 'INTERNATIONAL']);
    strengthMember($org);

    $rows = strengthRows($org, 'posting');

    // Units come before districts, and the athletes without a posting are last.
    expect($rows->pluck('name')->all())->toBe(['Zebra Battalion', 'Agra', 'Not set', 'Total'])
        ->and($rows['Zebra Battalion'])->toMatchArray(['total' => 1, 'women' => 1, 'men' => 0])
        ->and($rows['Agra'])->toMatchArray(['total' => 2, 'gd' => 1, 'gd_men' => 1, 'sports_quota' => 1, 'level_international' => 1])
        ->and($rows['Total'])->toMatchArray(['total' => 4, 'women' => 1, 'men' => 3, 'level_national' => 3]);
});

test('only athletes of the own organisation who have not left are counted', function (): void {
    $org = Organization::factory()->create();
    strengthMember($org);
    strengthMember($org, ['current_status' => 'INACTIVE', 'full_name' => 'Inactive']);
    strengthMember($org, ['current_status' => 'RESIGNED']);
    strengthMember($org)->delete();
    strengthMember(Organization::factory()->create());

    expect(strengthRows($org, 'posting')['Total']['total'])->toBe(2)
        ->and(strengthRows($org, 'posting', ['member_name' => 'inactive'])['Total']['total'])->toBe(1)
        // Neither is in a team, so both are inactive.
        ->and(strengthRows($org, 'posting', ['player_status' => 'INACTIVE'])['Total']['total'])->toBe(2)
        ->and(strengthRows($org, 'posting', ['player_status' => 'ACTIVE']))->toBeEmpty();
});

test('an athlete with two sports is in both, but once in the total', function (): void {
    $org = Organization::factory()->create();
    $judo = Sport::factory()->create(['organization_id' => $org->id, 'name' => 'Judo']);
    $karate = Sport::factory()->create(['organization_id' => $org->id, 'name' => 'Karate']);
    strengthMember($org)->playableSports()->attach([$judo->id, $karate->id]);

    $rows = strengthRows($org, 'sport');

    expect($rows['Judo']['total'])->toBe(1)
        ->and($rows['Karate']['total'])->toBe(1)
        ->and($rows['Total']['total'])->toBe(1)
        ->and(strengthRows($org, 'sport', ['sport_id' => $judo->id])->keys()->all())->toBe(['Judo', 'Total']);
});

test('athletes are grouped by their current team', function (): void {
    $org = Organization::factory()->create();
    $team = Team::factory()->create(['organization_id' => $org->id, 'name' => 'Judo A', 'is_active' => true]);
    $closedTeam = Team::factory()->create(['organization_id' => $org->id, 'is_active' => false]);
    TeamMember::factory()->create(['team_id' => $team->id, 'member_id' => strengthMember($org)->id]);
    TeamMember::factory()->create(['team_id' => $team->id, 'member_id' => strengthMember($org)->id, 'left_on' => '2024-01-01']);
    TeamMember::factory()->create(['team_id' => $closedTeam->id, 'member_id' => strengthMember($org)->id]);

    $rows = strengthRows($org, 'team');

    expect($rows->map(fn (array $row): int => $row['total'])->all())->toBe(['Judo A' => 1, 'Not set' => 2, 'Total' => 3]);
});

test('ranks are in their own order, whichever way they are stored', function (): void {
    $org = Organization::factory()->create();
    Rank::firstOrCreate(['code' => 'INSPECTOR'], ['name' => 'Inspector', 'rank_order' => 1])->update(['name' => 'Inspector', 'rank_order' => 1, 'is_active' => true]);
    Rank::firstOrCreate(['code' => 'CONSTABLE'], ['name' => 'Constable', 'rank_order' => 9])->update(['name' => 'Constable', 'rank_order' => 9, 'is_active' => true]);
    strengthMember($org, ['rank' => 'CONSTABLE']);
    strengthMember($org, ['rank' => 'INSPECTOR']);

    expect(strengthRows($org, 'rank')->keys()->all())->toBe(['Inspector', 'Constable', 'Total']);
});

test('a home district outside the list is its own group', function (): void {
    $org = Organization::factory()->create();
    $district = District::factory()->create(['name' => 'Agra']);
    strengthMember($org, ['home_district_id' => $district->id]);
    strengthMember($org, ['other_home_district' => 'Patna']);

    expect(strengthRows($org, 'home_district')->keys()->all())->toBe(['Agra', 'Patna', 'Total']);
});

test('the posting filter keeps the athletes of one district', function (): void {
    $org = Organization::factory()->create();
    $district = District::factory()->create(['name' => 'Agra']);
    strengthMember($org, ['posting_district_id' => $district->id]);
    strengthMember($org);

    expect(strengthRows($org, 'posting', ['posting' => "district:{$district->id}"])->keys()->all())->toBe(['Agra', 'Total']);
});

test('without athletes the report is empty', function (): void {
    expect(strengthRows(Organization::factory()->create(), 'posting'))->toBeEmpty();
});

test('the names behind a number can be opened', function (): void {
    [$user, $org] = strengthUser();
    $district = District::factory()->create(['name' => 'Agra']);
    strengthMember($org, ['full_name' => 'Woman in Agra', 'gender' => 'F', 'posting_district_id' => $district->id]);
    strengthMember($org, ['full_name' => 'Man in Agra', 'posting_district_id' => $district->id]);
    strengthMember($org, ['full_name' => 'Other woman', 'gender' => 'F']);

    $names = fn (array $query): array => $this->actingAs($user)
        ->getJson(route('reports.strength.athletes', $query))
        ->assertOk()
        ->json('athletes.*.full_name');

    expect($names(['group' => "district:{$district->id}", 'count' => 'women']))->toBe(['Woman in Agra'])
        ->and($names(['group' => StrengthReport::NO_GROUP, 'count' => 'total']))->toBe(['Other woman'])
        ->and($names(['count' => 'women']))->toBe(['Other woman', 'Woman in Agra']);
});

test('the names need a known number and the permission', function (): void {
    [$user] = strengthUser();

    $this->actingAs($user)->getJson(route('reports.strength.athletes', ['count' => 'nonsense']))->assertUnprocessable();
    $this->actingAs($user)->getJson(route('reports.strength.athletes', ['count' => 'total', 'posting' => 'x']))->assertUnprocessable();
    $this->actingAs(rcUser())->getJson(route('reports.strength.athletes', ['count' => 'total']))->assertForbidden();
});

test('the page has the total apart from the rows', function (): void {
    [$user, $org] = strengthUser();
    strengthMember($org);

    $this->actingAs($user)
        ->get(route('reports.show', ['key' => 'strength', 'group_by' => 'rank']))
        ->assertInertia(fn ($page) => $page
            ->component('reports/show')
            ->where('filters.group_by', 'rank')
            ->where('table.columns.0.label', 'Rank')
            ->has('table.rows', 1)
            ->where('table.rows.0.group', StrengthReport::NO_GROUP)
            ->where('table.totals.total', 1));
});
