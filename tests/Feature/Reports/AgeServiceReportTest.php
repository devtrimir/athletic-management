<?php

declare(strict_types=1);

use App\Models\District;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Sport;
use App\Services\Reports\AgeServiceReport;
use App\Services\Reports\StrengthReport;
use App\Support\Members\Age;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    app()->setLocale('en');
    $this->travelTo('2026-12-27 12:00:00');
});

/** @param  array<string, mixed>  $values */
function agedAthlete(Organization $org, string $name, ?string $dateOfBirth, array $values = []): Member
{
    return Member::factory()->create([
        'organization_id' => $org->id,
        'full_name' => $name,
        'dob' => $dateOfBirth,
        'joining_date' => null,
        'current_status' => 'ACTIVE',
        ...$values,
    ]);
}

/**
 * @param  array<string, mixed>  $filters
 * @return list<string>
 */
function agedNames(Organization $org, array $filters = []): array
{
    return app(AgeServiceReport::class)->run($org->id, $filters)->pluck('name')->all();
}

test('the age goes up on the birthday', function (?string $dateOfBirth, ?int $years, ?int $group): void {
    expect(Age::years($dateOfBirth))->toBe($years)
        ->and(Age::group($dateOfBirth))->toBe($group);
})->with([
    'birthday today' => ['2001-12-27', 25, 25],
    'birthday tomorrow' => ['2001-12-28', 24, 20],
    'youngest group' => ['2008-01-01', 18, 0],
    'oldest group' => ['1960-01-01', 66, 55],
    'future date' => ['2030-01-01', null, null],
    'no date' => [null, null, null],
]);

test('the retirement is on the last day of a month', function (?string $dateOfBirth, ?string $retirement): void {
    expect(Age::retirementDate($dateOfBirth))->toBe($retirement);
})->with([
    'in the month of the birthday' => ['1973-06-30', '2033-06-30'],
    'born on the first of a month' => ['1967-01-01', '2026-12-31'],
    'born on the second of a month' => ['1967-01-02', '2027-01-31'],
    'born on a leap day' => ['1968-02-29', '2028-02-29'],
    'no date' => [null, null],
]);

test('the age groups have names without gaps', function (): void {
    expect(array_values(Age::groups()))
        ->toBe(['Under 20', '20–24', '25–29', '30–34', '35–39', '40–44', '45–49', '50–54', '55 and over']);
});

test('the active athletes are listed, the oldest first', function (): void {
    $org = Organization::factory()->create();
    agedAthlete($org, 'Young', '2004-01-01');
    agedAthlete($org, 'B same age', '1990-01-01');
    agedAthlete($org, 'A same age', '1990-01-01');
    agedAthlete($org, 'Retired', '1960-01-01', ['current_status' => 'RETIRED']);
    agedAthlete($org, 'Deleted', '1960-01-01')->delete();
    agedAthlete(Organization::factory()->create(), 'Stranger', '1960-01-01');

    expect(agedNames($org))->toBe(['A same age', 'B same age', 'Young']);
});

test('a row has the age, the completed years of service and the retirement', function (): void {
    $org = Organization::factory()->create();
    agedAthlete($org, 'Athlete', '1990-05-10', ['joining_date' => '2016-12-28']);
    agedAthlete($org, 'Wrong date', '1991-05-10', ['joining_date' => '0021-06-09']);

    $rows = app(AgeServiceReport::class)->run($org->id, [])->keyBy('name');

    expect($rows['Athlete'])->toMatchArray(['age' => 36, 'service' => 9, 'retirement' => '2050-05-31'])
        ->and($rows['Wrong date']['service'])->toBeNull();
});

test('the filters keep one age group, sport or posting', function (): void {
    $org = Organization::factory()->create();
    $district = District::factory()->create();
    $sport = Sport::factory()->create(['organization_id' => $org->id]);
    agedAthlete($org, 'Match', '2000-01-01', ['posting_district_id' => $district->id])->playableSports()->attach($sport->id);
    agedAthlete($org, 'Other', '1980-01-01');

    foreach ([['age_group' => 25], ['age_group' => '25'], ['sport_id' => $sport->id], ['posting' => "district:{$district->id}"]] as $filters) {
        expect(agedNames($org, $filters))->toBe(['Match']);
    }
});

test('the page offers the age groups, and the print names the chosen one', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    agedAthlete($user->organization, 'Teenager', '2008-01-01');
    $filters = ['key' => 'age-service', 'age_group' => 0];

    $this->actingAs($user)
        ->get(route('reports.show', $filters))
        ->assertInertia(fn ($page) => $page
            ->has('ageGroups', 9)
            ->where('ageGroups.0', ['value' => '0', 'label' => 'Under 20'])
            ->has('table.rows', 1)
            ->where('table.rows.0.cells.age', 18));

    $this->get(route('reports.print', $filters))
        ->assertInertia(fn ($page) => $page->where('filterLines', ['Age group: Under 20']));

    $this->get(route('reports.show', ['key' => 'age-service', 'age_group' => 27]))->assertSessionHasErrors('age_group');
});

test('the strength report counts the athletes per age group, the youngest first', function (): void {
    $org = Organization::factory()->create();
    agedAthlete($org, 'Old', '1970-01-01', ['gender' => 'M']);
    agedAthlete($org, 'Teenager', '2008-01-01', ['gender' => 'F']);
    agedAthlete($org, 'Woman', '2000-01-01', ['gender' => 'F']);
    agedAthlete($org, 'Man', '1999-01-01', ['gender' => 'M']);
    $report = app(StrengthReport::class);
    $filters = ['group_by' => 'age_group'];
    $rows = $report->run($org->id, $filters);

    expect($rows->pluck('total', 'name')->all())->toBe(['Under 20' => 1, '25–29' => 2, '55 and over' => 1, 'Total' => 4])
        ->and($rows[1])->toMatchArray(['women' => 1, 'men' => 1])
        ->and(array_column($report->athletes($org->id, $filters, '0', 'total'), 'full_name'))->toBe(['Teenager']);
});
