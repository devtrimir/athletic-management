<?php

declare(strict_types=1);

use App\Models\District;
use App\Models\Member;
use App\Models\MemberStatusHistory;
use App\Models\Organization;
use App\Models\ServiceStatus;
use App\Services\Reports\JoiningExitReport;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Collection;

uses(RefreshDatabase::class);

/** @param  array<string, mixed>  $values */
function logAthlete(Organization $org, string $name, array $values = []): Member
{
    return Member::factory()->create(['organization_id' => $org->id, 'full_name' => $name, 'joining_date' => '2010-06-15', ...$values]);
}

/** An athlete whose status changed, as the status dialog records it. */
function athleteWhoLeft(Organization $org, string $name, string $status, string $effectiveOn, ?string $reason = null): Member
{
    $member = logAthlete($org, $name, ['current_status' => $status]);
    MemberStatusHistory::factory()->create(['member_id' => $member->id, 'status' => $status, 'effective_on' => $effectiveOn, 'reason' => $reason]);

    return $member;
}

/**
 * @param  array<string, mixed>  $filters
 * @return Collection<int, array<string, mixed>>
 */
function logRows(Organization $org, string $tab, array $filters = []): Collection
{
    return app(JoiningExitReport::class)->run($org->id, ['group_by' => $tab, ...$filters]);
}

test('the athletes who joined are listed, the newest first', function (): void {
    $org = Organization::factory()->create();
    logAthlete($org, 'Old', ['joining_date' => '2001-01-01']);
    logAthlete($org, 'New', ['joining_date' => '2024-01-01', 'current_status' => 'RETIRED']);
    logAthlete($org, 'No date', ['joining_date' => null]);
    logAthlete($org, 'Deleted')->delete();
    logAthlete(Organization::factory()->create(), 'Stranger');

    expect(logRows($org, 'joined')->pluck('name')->all())->toBe(['New', 'Old'])
        ->and(logRows($org, 'joined', ['from_date' => '2020-01-01'])->pluck('name')->all())->toBe(['New'])
        ->and(logRows($org, 'joined', ['to_date' => '2020-01-01'])->pluck('name')->all())->toBe(['Old']);
});

test('every way to leave is listed, but not an inactive athlete', function (): void {
    $org = Organization::factory()->create();

    foreach (ServiceStatus::codes('members') as $status) {
        athleteWhoLeft($org, $status, $status, '2024-01-01');
    }

    expect(logRows($org, 'left')->pluck('status')->sort()->values()->all())
        ->toBe(['DECEASED', 'DISMISSED', 'DOPING_DISQUALIFIED', 'RESIGNED', 'RETIRED'])
        ->and(logRows($org, 'left', ['status' => 'RETIRED'])->pluck('name')->all())->toBe(['RETIRED']);
});

test('an exit has the date, reason and completed years of service', function (): void {
    $org = Organization::factory()->create();
    athleteWhoLeft($org, 'Day before the anniversary', 'RETIRED', '2024-06-14', 'Age');
    athleteWhoLeft($org, 'On the anniversary', 'RESIGNED', '2024-06-15');

    $rows = logRows($org, 'left')->keyBy('name');

    expect($rows['Day before the anniversary'])->toMatchArray(['service' => 13, 'reason' => 'Age'])
        ->and($rows['On the anniversary']['service'])->toBe(14);
});

test('no years of service are shown for a joining date that cannot be right', function (?string $joiningDate): void {
    $org = Organization::factory()->create();
    athleteWhoLeft($org, 'A', 'RETIRED', '2024-01-01')->update(['joining_date' => $joiningDate]);

    expect(logRows($org, 'left')[0]['service'])->toBeNull();
})->with(['year typed with two digits' => '0021-06-09', 'after the exit' => '2024-06-01', 'missing' => null]);

test('the last record of the present status counts, and gives one row', function (): void {
    $org = Organization::factory()->create();
    $member = athleteWhoLeft($org, 'Returned once', 'RESIGNED', '2015-01-01', 'First');
    MemberStatusHistory::factory()->create(['member_id' => $member->id, 'status' => 'ACTIVE', 'effective_on' => '2016-01-01']);
    MemberStatusHistory::factory()->create(['member_id' => $member->id, 'status' => 'RESIGNED', 'effective_on' => '2020-01-01', 'reason' => 'Second']);
    MemberStatusHistory::factory()->create(['member_id' => athleteWhoLeft($org, 'Active again', 'RESIGNED', '2019-01-01')->id, 'status' => 'ACTIVE', 'effective_on' => '2021-01-01']);
    Member::withoutGlobalScopes()->where('full_name', 'Active again')->update(['current_status' => 'ACTIVE']);

    expect(logRows($org, 'left')->pluck('reason')->all())->toBe(['Second']);
});

test('who left without a recorded date is still listed, at the end', function (): void {
    $org = Organization::factory()->create();
    logAthlete($org, 'No record', ['current_status' => 'DECEASED']);
    athleteWhoLeft($org, 'With record', 'RETIRED', '2001-01-01');

    expect(logRows($org, 'left')->pluck('name')->all())->toBe(['With record', 'No record'])
        ->and(logRows($org, 'left')[1])->toMatchArray(['effective_on' => null, 'service' => null]);
});

test('the filters narrow the list', function (): void {
    $org = Organization::factory()->create();
    $district = District::factory()->create();
    logAthlete($org, 'Amit Kumar', ['pno' => '1001', 'posting_district_id' => $district->id]);
    logAthlete($org, 'Ravi Singh', ['pno' => '2002']);

    foreach ([['member_name' => 'Amit'], ['pno' => '100'], ['posting' => "district:{$district->id}"]] as $filters) {
        expect(logRows($org, 'joined', $filters)->pluck('name')->all())->toBe(['Amit Kumar']);
    }
});

test('the page has two tabs, and the print names the tab', function (): void {
    $user = rcUser('reports.view');
    $user->update(['locale' => 'en']);
    athleteWhoLeft($user->organization, 'A', 'DOPING_DISQUALIFIED', '2024-01-01');

    $this->actingAs($user)
        ->get(route('reports.show', 'joining-exit-log'))
        ->assertInertia(fn ($page) => $page->where('filters.group_by', 'joined')->where('statuses', [])->has('table.rows', 1));

    $this->get(route('reports.show', ['key' => 'joining-exit-log', 'group_by' => 'left']))
        ->assertInertia(fn ($page) => $page
            ->where('statuses', ServiceStatus::leftCodes())
            ->where('table.rows.0.cells.status', 'Disqualified for doping'));

    $this->get(route('reports.print', ['key' => 'joining-exit-log', 'group_by' => 'left', 'status' => 'DOPING_DISQUALIFIED']))
        ->assertInertia(fn ($page) => $page->where('filterLines', ['List: Left', 'Status: Disqualified for doping']));
});

test('an inactive status is refused as a way to leave', function (): void {
    $this->actingAs(rcUser('reports.view'))
        ->getJson(route('reports.show', ['key' => 'joining-exit-log', 'group_by' => 'left', 'status' => 'INACTIVE']))
        ->assertUnprocessable();
});
