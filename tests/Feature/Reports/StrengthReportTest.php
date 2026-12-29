<?php

declare(strict_types=1);

use App\Models\Achievement;
use App\Models\District;
use App\Models\Event;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Participation;
use App\Models\Rank;
use App\Models\Sport;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\Tournament;
use App\Models\Unit;
use App\Models\User;
use App\Services\Reports\StrengthAthletesReport;
use App\Services\Reports\StrengthReport;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Collection;
use PhpOffice\PhpSpreadsheet\IOFactory;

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

test('each level is a row with its women and men, highest first', function (): void {
    $org = Organization::factory()->create();
    strengthMember($org, ['player_level' => 'STATE']);
    strengthMember($org, ['player_level' => 'INTERNATIONAL', 'gender' => 'F']);
    strengthMember($org, ['player_level' => 'INTERNATIONAL', 'player_category' => 'GD']);

    $rows = strengthRows($org, 'level');

    expect($rows->pluck('group')->all())->toBe(['INTERNATIONAL', 'STATE', null])
        ->and($rows->first())->toMatchArray(['total' => 2, 'women' => 1, 'men' => 1, 'gd' => 1, 'sports_quota' => 1])
        ->and($rows->last())->toMatchArray(['total' => 3]);
});

test('on the level tab no column repeats the levels', function (): void {
    $keys = fn (string $groupBy): array => array_column(app(StrengthReport::class)->columns(['group_by' => $groupBy]), 'key');

    expect($keys('sport'))->toContain('level_international')
        ->and($keys('level'))->toContain('women', 'men', 'gd', 'sports_quota', 'total')
        ->and(preg_grep('/^level_/', $keys('level')))->toBe([]);
});

test('the athletes can be filtered by level, category, gender and rank', function (array $filter): void {
    $org = Organization::factory()->create();
    Rank::firstOrCreate(['code' => 'INSPECTOR'], ['name' => 'Inspector', 'rank_order' => 1])->update(['name' => 'Inspector', 'is_active' => true]);
    // The rank is stored by its name here, and the filter sends the code.
    strengthMember($org, ['player_level' => 'INTERNATIONAL', 'player_category' => 'GD', 'gender' => 'F', 'rank' => 'Inspector']);
    strengthMember($org);

    expect(strengthRows($org, 'level', $filter)['Total']['total'])->toBe(1);
})->with([
    [['player_level' => 'INTERNATIONAL']],
    [['player_category' => 'GD']],
    [['gender' => 'F']],
    [['rank' => 'INSPECTOR']],
]);

test('the names behind a number can be opened', function (): void {
    [$user, $org] = strengthUser();
    $district = District::factory()->create(['name' => 'Agra']);
    strengthMember($org, ['full_name' => 'Woman in Agra', 'gender' => 'F', 'posting_district_id' => $district->id]);
    strengthMember($org, ['full_name' => 'Man in Agra', 'posting_district_id' => $district->id]);
    strengthMember($org, ['full_name' => 'Other woman', 'gender' => 'F']);

    $names = fn (array $query): array => array_column(array_column($this->actingAs($user)
        ->get(route('reports.show', ['key' => 'strength-athletes', ...$query]))
        ->assertOk()
        ->inertiaProps('table.rows'), 'cells'), 'member');

    expect($names(['group' => "district:{$district->id}", 'count' => 'women']))->toBe(['Woman in Agra'])
        ->and($names(['group' => StrengthReport::NO_GROUP, 'count' => 'total']))->toBe(['Other woman'])
        ->and($names(['count' => 'women']))->toBe(['Other woman', 'Woman in Agra'])
        ->and($names(['count' => 'women', 'posting' => "district:{$district->id}"]))->toBe(['Woman in Agra']);
});

test('the number that was opened is set as filters', function (string $groupBy, ?string $group, string $count, array $filters): void {
    expect(StrengthReport::filtersOfNumber($groupBy, $group, $count))->toEqualCanonicalizing($filters)
        ->toMatchArray($filters);
})->with([
    'a total' => ['posting', null, 'level_international', ['player_level' => 'INTERNATIONAL', 'group' => null]],
    'a level' => ['level', 'STATE', 'women', ['gender' => 'F', 'player_level' => 'STATE', 'group' => null]],
    'a sport' => ['sport', '7', 'gd_men', ['player_category' => 'GD', 'gender' => 'M', 'sport_id' => 7, 'group' => null]],
    'a posting' => ['posting', 'district:3', 'total', ['posting' => 'district:3', 'group' => null]],
    'a rank' => ['rank', 'CONSTABLE', 'total', ['rank' => 'CONSTABLE', 'group' => null]],
    'a group without a filter' => ['team', '4', 'men', ['gender' => 'M', 'group' => '4']],
    'athletes without a sport' => ['sport', StrengthReport::NO_GROUP, 'total', ['group' => StrengthReport::NO_GROUP]],
]);

test('every number has as many names as it says', function (string $groupBy): void {
    [$user, $org] = strengthUser();
    $judo = Sport::factory()->create(['organization_id' => $org->id, 'name' => 'Judo']);
    $karate = Sport::factory()->create(['organization_id' => $org->id, 'name' => 'Karate']);
    $district = District::factory()->create(['name' => 'Agra']);
    $team = Team::factory()->create(['organization_id' => $org->id, 'name' => 'Judo A', 'is_active' => true]);
    $woman = strengthMember($org, ['gender' => 'F', 'player_level' => 'INTERNATIONAL', 'posting_district_id' => $district->id, 'home_district_id' => $district->id, 'dob' => '1990-01-01']);
    $woman->playableSports()->attach([$judo->id, $karate->id]);
    TeamMember::factory()->create(['team_id' => $team->id, 'member_id' => $woman->id]);
    strengthMember($org, ['player_category' => 'GD', 'rank' => 'CONSTABLE', 'dob' => '2004-01-01'])->playableSports()->attach($judo);
    strengthMember($org, ['other_home_district' => 'Patna']);

    $columns = array_column(app(StrengthReport::class)->columns(['group_by' => $groupBy]), 'key');

    foreach (strengthRows($org, $groupBy) as $row) {
        foreach (array_intersect(['total', 'women', 'gd', 'level_international', 'medal_any', 'medal_none'], $columns) as $count) {
            $this->actingAs($user)
                ->get(route('reports.show', array_filter(['key' => 'strength-athletes', 'group_by' => $groupBy, 'group' => $row['group'] ?? null, 'count' => $count])))
                ->assertInertia(fn ($page) => $page->has('table.rows', $row[$count]));
        }
    }
})->with(array_keys(StrengthReport::GROUPS));

test('the filter bar shows the number, and a group without a filter gets one', function (): void {
    [$user, $org] = strengthUser();
    $team = Team::factory()->create(['organization_id' => $org->id, 'name' => 'Judo A', 'is_active' => true]);
    TeamMember::factory()->create(['team_id' => $team->id, 'member_id' => strengthMember($org)->id]);
    $url = fn (string $route, array $query): string => route($route, ['key' => 'strength-athletes', 'count' => 'men', ...$query]);

    $this->actingAs($user)->get($url('reports.show', ['group_by' => 'level', 'group' => 'NATIONAL']))
        ->assertInertia(fn ($page) => $page
            ->where('filters.player_level', 'NATIONAL')
            ->where('filters.gender', 'M')
            ->where('groups', [])
            ->missing('filters.count'));

    $this->get($url('reports.show', ['group_by' => 'team', 'group' => $team->id]))
        ->assertInertia(fn ($page) => $page
            ->where('filters.group', (string) $team->id)
            ->where('groups', [['value' => (string) $team->id, 'label' => 'Judo A']]));

    $this->get($url('reports.print', ['group_by' => 'team', 'group' => $team->id]))
        ->assertInertia(fn ($page) => $page->where('filterLines', ['Team: Judo A', 'Gender: Male']));
});

/** @param  list<string>  $medals */
function strengthWinner(Organization $org, array $medals, array $values = []): Member
{
    $member = strengthMember($org, $values);

    foreach ($medals as $medal) {
        $tournament = Tournament::factory()->create(['organization_id' => $org->id]);
        $event = Event::factory()->create(['tournament_id' => $tournament->id]);
        $participation = Participation::factory()->create(['event_id' => $event->id, 'member_id' => $member->id]);
        Achievement::factory()->create(['participation_id' => $participation->id, 'medal_type' => $medal]);
    }

    return $member;
}

test('medal winners are counted once, whatever number of medals they have', function (): void {
    $org = Organization::factory()->create();
    strengthWinner($org, ['GOLD', 'GOLD', 'SILVER'], ['player_level' => 'INTERNATIONAL']);
    strengthWinner($org, ['BRONZE']);
    strengthMember($org);

    $rows = strengthRows($org, 'level');

    expect($rows['Total'])->toMatchArray(['medal_any' => 2, 'medal_gold' => 1, 'medal_silver' => 1, 'medal_bronze' => 1, 'medal_none' => 1])
        ->and($rows->first())->toMatchArray(['group' => 'INTERNATIONAL', 'medal_any' => 1, 'medal_none' => 0])
        ->and(strengthRows($org, 'level', ['medal' => 'GOLD'])['Total']['total'])->toBe(1)
        ->and(strengthRows($org, 'level', ['medal' => 'NONE'])['Total']['total'])->toBe(1);
});

test('the names behind a medal have the medals of each athlete', function (): void {
    [$user, $org] = strengthUser();
    strengthWinner($org, ['GOLD', 'GOLD', 'SILVER'], ['full_name' => 'Winner']);
    strengthMember($org);

    $this->actingAs($user)
        ->get(route('reports.show', ['key' => 'strength-athletes', 'count' => 'medal_gold']))
        ->assertInertia(fn ($page) => $page
            ->where('filters.medal', 'GOLD')
            ->has('table.rows', 1)
            ->where('table.rows.0.cells.member', 'Winner')
            ->where('table.rows.0.cells.gold', 2)
            ->where('table.rows.0.cells.silver', 1)
            ->where('table.rows.0.cells.bronze', null)
            ->where('table.rows.0.cells.medal_total', 3));

    $this->get(route('reports.print', ['key' => 'strength-athletes', 'medal' => 'GOLD']))
        ->assertInertia(fn ($page) => $page->where('filterLines', ['Medal: Gold winners']));
});

test('the names have the sports and teams of each athlete', function (): void {
    [, $org] = strengthUser();
    $sports = ['Judo', 'Karate'];
    $member = strengthMember($org);
    $member->playableSports()->attach(array_map(
        fn (string $name): int => Sport::factory()->create(['organization_id' => $org->id, 'name' => $name])->id,
        $sports,
    ));
    $team = Team::factory()->create(['organization_id' => $org->id, 'name' => 'Judo A', 'is_active' => true]);
    TeamMember::factory()->create(['team_id' => $team->id, 'member_id' => $member->id]);

    $athletes = app(StrengthAthletesReport::class)->run($org->id, ['group_by' => 'sport']);

    expect($athletes)->toHaveCount(1)
        ->and($athletes->first())->toMatchArray(['sports' => $sports, 'teams' => ['Judo A']]);
});

test('the names are printed with the chosen columns', function (): void {
    [$user, $org] = strengthUser();
    strengthMember($org);

    $this->actingAs($user)
        ->get(route('reports.print', ['key' => 'strength-athletes', 'count' => 'men', 'gender' => 'M', 'columns' => ['home_district', 'age']]))
        ->assertInertia(fn ($page) => $page
            ->component('reports/print')
            ->where('title', 'Athletes')
            ->where('chosenColumns', ['member', 'age', 'home_district'])
            ->where('filterLines', ['Gender: Male'])
            ->has('table.rows', 1));
});

test('the names can be downloaded with the chosen columns', function (): void {
    [$user, $org] = strengthUser();
    strengthMember($org, ['full_name' => 'Asha']);

    $file = $this->actingAs($user)
        ->get(route('reports.export', ['key' => 'strength-athletes', 'format' => 'xlsx', 'count' => 'men', 'columns' => ['age']]))
        ->assertOk()
        ->baseResponse->getFile();
    $cells = collect(IOFactory::load($file->getPathname())->getActiveSheet()->toArray())->flatten()->filter();

    expect($cells)->toContain('Athletes', 'Asha', 'Age')->not->toContain('Posting');
});

test('personal details of the names need members.view', function (): void {
    [$user] = strengthUser();
    $keys = fn (User $user): array => array_column($this->actingAs($user)
        ->get(route('reports.show', 'strength-athletes'))
        ->inertiaProps('table.columns'), 'key');

    expect(array_intersect(['mobile', 'dob', 'father_name'], $keys($user)))->toBe([])
        ->and($keys(rcUser('reports.view', 'members.view')))->toContain('mobile', 'dob', 'father_name');
});

test('the names need a known number and the permission', function (): void {
    [$user] = strengthUser();

    $this->actingAs($user)->getJson(route('reports.show', ['key' => 'strength-athletes', 'count' => 'nonsense']))->assertUnprocessable();
    $this->actingAs($user)->getJson(route('reports.show', ['key' => 'strength-athletes', 'posting' => 'x']))->assertUnprocessable();
    $this->actingAs(rcUser())->getJson(route('reports.show', 'strength-athletes'))->assertForbidden();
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
