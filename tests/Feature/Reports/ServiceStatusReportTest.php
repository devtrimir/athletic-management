<?php

declare(strict_types=1);

use App\Models\Coach;
use App\Models\Incharge;
use App\Models\Member;
use App\Models\Organization;
use App\Models\Sport;
use App\Models\Team;
use App\Models\TeamInchargeAssignment;
use App\Services\Reports\ServiceStatusReport;
use Illuminate\Support\Collection;

/** A person of a tab with a status, and the record of the change unless there is no date. */
function personWithStatus(Organization $org, string $tab, string $name, string $status, ?string $since = null, ?string $reason = null): Member|Coach|Incharge
{
    [$factory, $column] = match ($tab) {
        'athletes' => [Member::factory(), 'current_status'],
        'coaches' => [Coach::factory(), 'coach_status'],
        'incharges' => [Incharge::factory(), 'status'],
    };
    $person = $factory->create(['organization_id' => $org->id, 'full_name' => $name, $column => $status]);

    if ($since !== null) {
        $person->statusHistory()->create(['status' => $status, 'effective_on' => $since, 'reason' => $reason]);
    }

    return $person;
}

/**
 * @param  array<string, mixed>  $filters
 * @return Collection<int, array<string, mixed>>
 */
function statusRows(Organization $org, string $tab, array $filters = []): Collection
{
    return app(ServiceStatusReport::class)->run($org->id, ['group_by' => $tab, ...$filters]);
}

test('people are listed with the date and reason of their status, the newest change first', function (string $tab): void {
    $org = Organization::factory()->create();
    personWithStatus($org, $tab, 'Never changed', 'ACTIVE');
    personWithStatus($org, $tab, 'Old change', 'RETIRED', '2020-01-01', 'Age');
    personWithStatus($org, $tab, 'New change', 'RESIGNED', '2026-05-01', 'Own wish');
    personWithStatus($org, $tab, 'Archived', 'RETIRED', '2026-06-01')->delete();
    personWithStatus(Organization::factory()->create(), $tab, 'Stranger', 'RETIRED', '2026-06-01');

    $rows = statusRows($org, $tab);

    expect($rows->pluck('name')->all())->toBe(['New change', 'Old change', 'Never changed'])
        ->and($rows->pluck('status')->all())->toBe(['RESIGNED', 'RETIRED', 'ACTIVE'])
        ->and($rows->pluck('reason')->all())->toBe(['Own wish', 'Age', null])
        ->and($rows[1]['effective_on'])->toStartWith('2020-01-01');
})->with(['athletes', 'coaches', 'incharges']);

test('the date is that of the present status, not of an earlier one', function (): void {
    $org = Organization::factory()->create();
    $member = personWithStatus($org, 'athletes', 'Amit', 'DOPE_POSITIVE', '2024-03-01', 'Sample A');
    $member->statusHistory()->create(['status' => 'DOPE_POSITIVE', 'effective_on' => '2022-01-01', 'reason' => 'First time']);
    $member->statusHistory()->create(['status' => 'INACTIVE', 'effective_on' => '2025-01-01', 'reason' => 'Injury']);

    expect(statusRows($org, 'athletes'))->toHaveCount(1)
        ->and(statusRows($org, 'athletes')[0]['reason'])->toBe('Sample A');
});

test('the list can be limited by status, date and name', function (string $tab): void {
    $org = Organization::factory()->create();
    personWithStatus($org, $tab, 'Amit', 'RETIRED', '2020-01-01');
    personWithStatus($org, $tab, 'Binod', 'RETIRED', '2025-01-01');
    personWithStatus($org, $tab, 'Chetan', 'RESIGNED', '2025-02-01');

    $names = fn (array $filters): array => statusRows($org, $tab, $filters)->pluck('name')->all();

    expect($names(['status' => 'RETIRED']))->toBe(['Binod', 'Amit'])
        ->and($names(['from_date' => '2025-01-01']))->toBe(['Chetan', 'Binod'])
        ->and($names(['to_date' => '2020-12-31']))->toBe(['Amit'])
        ->and($names(['member_name' => 'chet']))->toBe(['Chetan']);
})->with(['athletes', 'coaches', 'incharges']);

test('a prabhari is found by the sport of the present teams', function (): void {
    $org = Organization::factory()->create();
    $judo = Sport::factory()->create();
    $incharge = personWithStatus($org, 'incharges', 'Asha', 'ACTIVE');
    $former = personWithStatus($org, 'incharges', 'Former', 'ACTIVE');
    $team = Team::factory()->create(['organization_id' => $org->id, 'sport_id' => $judo->id]);
    TeamInchargeAssignment::factory()->create(['team_id' => $team->id, 'incharge_id' => $incharge->id, 'is_current' => true]);
    TeamInchargeAssignment::factory()->create(['team_id' => $team->id, 'incharge_id' => $former->id, 'is_current' => false]);

    expect(statusRows($org, 'incharges', ['sport_id' => $judo->id])->pluck('name')->all())->toBe(['Asha']);
});

test('the page shows the names of the statuses and leads to each profile', function (string $tab, string $role): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    $person = personWithStatus($user->organization, $tab, 'Amit', 'RETIRED', '2026-05-01');

    $this->actingAs($user)
        ->get(route('reports.show', ['key' => 'service-status', 'group_by' => $tab, 'status' => 'RETIRED']))
        ->assertInertia(fn ($page) => $page
            ->where('report.name', 'Status Report')
            ->where('filters.status', 'RETIRED')
            ->where('table.rows.0.member_id', $person->id)
            ->where('table.rows.0.role', $role)
            ->where('table.rows.0.cells.status', 'Retired')
            ->where('table.rows.0.cells.effective_on', '01/05/2026'));
})->with([['athletes', 'ATHLETE'], ['coaches', 'COACH'], ['incharges', 'INCHARGE']]);

test('each tab offers only its own statuses and drops the one of another tab', function (): void {
    $user = rcUser('reports.view');
    personWithStatus($user->organization, 'coaches', 'Coach', 'ACTIVE');

    $this->actingAs($user)
        ->get(route('reports.show', ['key' => 'service-status', 'status' => 'DOPE_POSITIVE']))
        ->assertInertia(fn ($page) => $page
            ->where('filters.group_by', 'athletes')
            ->where('filters.status', 'DOPE_POSITIVE')
            ->where('statuses', fn (Collection $statuses): bool => $statuses->contains('DOPE_POSITIVE') && ! $statuses->contains('SUSPENDED')));

    $this->get(route('reports.show', ['key' => 'service-status', 'group_by' => 'coaches', 'status' => 'DOPE_POSITIVE']))
        ->assertInertia(fn ($page) => $page
            ->where('filters.status', null)
            ->where('statuses', fn (Collection $statuses): bool => $statuses->contains('SUSPENDED') && ! $statuses->contains('DOPE_POSITIVE'))
            ->has('table.rows', 1));
});

test('an unknown status is refused', function (): void {
    $this->actingAs(rcUser('reports.view'))
        ->getJson(route('reports.show', ['key' => 'service-status', 'status' => 'NO_SUCH_STATUS']))
        ->assertUnprocessable();
});

test('the print names the list and the status, and the Excel file can be downloaded', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    $address = ['key' => 'service-status', 'group_by' => 'incharges', 'status' => 'RETIRED'];

    $this->actingAs($user)
        ->get(route('reports.print', $address))
        ->assertInertia(fn ($page) => $page->where('filterLines', ['List: Team prabharis', 'Status: Retired']));

    $this->get(route('reports.export', [...$address, 'format' => 'xlsx']))->assertOk()->assertDownload();
});
