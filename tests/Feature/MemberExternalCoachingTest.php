<?php

declare(strict_types=1);

use App\Models\ExternalCoachingAssignment;
use App\Models\ExternalCoachPerformanceUpdate;
use App\Models\Member;
use App\Models\Organization;
use App\Services\Reports\ExternalAttendanceReport;
use App\Support\Members\MemberExternalCoaching;
use App\Support\Reports\ReportTable;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

/** The organisation of a new user, who is signed in and has these permissions. */
function externalCoachingOrg(string ...$permissions): Organization
{
    $user = rcUser(...$permissions);
    test()->actingAs($user);

    return Organization::findOrFail($user->organization_id);
}

function fullExternalCoachingOrg(): Organization
{
    return externalCoachingOrg('members.view', 'external-training-attendances.view', 'external-coach-performance-updates.view');
}

/** @return array<string, mixed> What the signed-in user gets on the tab of this athlete. */
function externalCoachingOf(int $memberId, array $choices = []): array
{
    return app(MemberExternalCoaching::class)->forMember(Member::findOrFail($memberId), $choices);
}

function performanceUpdatesFor(ExternalCoachingAssignment $assignment, int $count, string $date): void
{
    ExternalCoachPerformanceUpdate::factory()->count($count)->create([
        'organization_id' => $assignment->organization_id,
        'external_coaching_assignment_id' => $assignment->id,
        'member_id' => $assignment->member_id,
        'external_coach_id' => $assignment->external_coach_id,
        'sport_id' => $assignment->sport_id,
        'update_date' => $date,
    ]);
}

test('all days are counted by month, and only the latest month is sent with its days', function (): void {
    $assignment = coachingAssignment(fullExternalCoachingOrg());
    // 1 January to 19 July: 150 present and 50 absent.
    attended($assignment, [...array_fill(0, 150, 'present'), ...array_fill(0, 50, 'absent')], firstDay: '2026-01-01');

    $data = externalCoachingOf($assignment->member_id);

    expect($data['summary'])->toMatchArray(['days' => 200, 'present' => 150, 'absent' => 50, 'percentage' => 75.0])
        ->and($data['counts'])->toBe(['attendance' => 200, 'performance' => 0, 'assignments' => 1])
        ->and(array_column($data['months'], 'month'))
        ->toBe(['2026-07', '2026-06', '2026-05', '2026-04', '2026-03', '2026-02', '2026-01'])
        ->and(array_column($data['months'], 'days'))->toBe([19, 30, 31, 30, 31, 28, 31])
        ->and($data['month'])->toBe('2026-07')
        ->and($data['days'])->toHaveCount(19)
        ->and($data['days'][0]['attendance_date'])->toBe('2026-07-19');
});

test('a chosen month opens with its first and last day, and an unknown one falls back to the latest', function (): void {
    $assignment = coachingAssignment(fullExternalCoachingOrg());
    attended($assignment, array_fill(0, 40, 'present'), firstDay: '2026-01-01');

    $january = externalCoachingOf($assignment->member_id, ['month' => '2026-01']);

    expect(array_column($january['days'], 'attendance_date'))->toHaveCount(31)->toContain('2026-01-01', '2026-01-31')
        ->and(externalCoachingOf($assignment->member_id, ['month' => '2020-01'])['month'])->toBe('2026-02');
});

test('the numbers are the same as in the attendance report', function (): void {
    $org = fullExternalCoachingOrg();
    $assignment = coachingAssignment($org);
    attended($assignment, ['present', 'late', 'absent', 'excused', 'not_marked']);
    attended($assignment, ['absent'], ['review_status' => 'corrected', 'corrected_attendance_status' => 'present'], '2026-04-01');
    attended($assignment, ['present'], ['review_status' => 'pending'], '2026-04-02');
    attended($assignment, ['absent'], ['review_status' => 'rejected'], '2026-04-03');
    attended($assignment, ['absent'], ['deleted_at' => now()], '2026-04-04');

    $summary = externalCoachingOf($assignment->member_id)['summary'];
    $report = ReportTable::build(app(ExternalAttendanceReport::class), $org->id, [])->rows[0]['cells'];
    $numbers = ['days' => 6, 'present' => 3, 'late' => 1, 'absent' => 1, 'excused' => 1, 'not_marked' => 1, 'pending' => 1, 'percentage' => 80.0];

    expect($summary)->toMatchArray([...$numbers, 'rejected' => 1])
        ->and($report)->toMatchArray($numbers);
});

test('a month with only rejected records is listed, so they can be found', function (): void {
    $assignment = coachingAssignment(fullExternalCoachingOrg());
    attended($assignment, ['present']);
    attended($assignment, ['present'], ['review_status' => 'rejected'], '2026-05-10');

    $data = externalCoachingOf($assignment->member_id);

    expect($data['months'][0])->toMatchArray(['month' => '2026-05', 'days' => 0, 'rejected' => 1, 'percentage' => null])
        ->and($data['days'])->toHaveCount(1)
        ->and($data['counts']['attendance'])->toBe(2);
});

test('two trainings on the same day count as two, and other athletes do not count', function (): void {
    $org = fullExternalCoachingOrg();
    $assignment = coachingAssignment($org);
    attended($assignment, ['present']);
    attended(coachingAssignment($org, coach: 'Coach B'), ['absent']);
    attended(coachingAssignment($org, 'Bina'), ['absent']);

    $data = externalCoachingOf($assignment->member_id);

    expect($data['summary'])->toMatchArray(['days' => 2, 'percentage' => 50.0])
        ->and(array_column(array_column($data['days'], 'external_coach'), 'name'))->toEqualCanonicalizing(['Coach A', 'Coach B']);
});

test('the filters count for the summary and for all views', function (): void {
    $org = fullExternalCoachingOrg();
    $first = coachingAssignment($org);
    $first->update(['start_date' => '2025-06-01', 'end_date' => '2026-02-28']);
    $second = coachingAssignment($org, coach: 'Coach B');
    $second->update(['start_date' => '2026-03-01', 'end_date' => '2026-12-31']);
    attended($first, ['present', 'present'], firstDay: '2025-12-31');
    attended($second, ['absent']);
    performanceUpdatesFor($first, 1, '2025-07-01');
    performanceUpdatesFor($second, 2, '2026-04-01');

    $all = externalCoachingOf($first->member_id);
    $byTraining = externalCoachingOf($first->member_id, ['training' => (string) $first->id]);
    $byYear = externalCoachingOf($first->member_id, ['year' => '2026']);

    expect($all['years'])->toBe([2026, 2025])
        ->and($all['trainings'])->toHaveCount(2)
        ->and($byTraining['counts'])->toBe(['attendance' => 2, 'performance' => 1, 'assignments' => 1])
        ->and($byTraining['summary']['percentage'])->toBe(100.0)
        // The first training began the year before and goes on in 2026.
        ->and($byYear['counts'])->toBe(['attendance' => 2, 'performance' => 2, 'assignments' => 2])
        ->and($byYear['summary']['percentage'])->toBe(50.0)
        ->and(array_column($byYear['months'], 'month'))->toBe(['2026-03', '2026-01']);
});

test('the training of another athlete and a year without training are ignored', function (): void {
    $org = fullExternalCoachingOrg();
    $assignment = coachingAssignment($org);
    attended($assignment, ['present']);

    $data = externalCoachingOf($assignment->member_id, ['training' => coachingAssignment($org, 'Bina')->id, 'year' => 1990]);

    expect($data['filters'])->toBe(['training' => null, 'year' => null])
        ->and($data['summary']['days'])->toBe(1);
});

test('the performance updates come in pages that keep the filters', function (): void {
    $assignment = coachingAssignment(fullExternalCoachingOrg());
    performanceUpdatesFor($assignment, 60, '2026-04-01');

    $this->get(route('members.external-coaching', [
        'member' => $assignment->member_id, 'view' => 'performance', 'training' => $assignment->id, 'page' => 3,
    ]))->assertInertia(fn ($page) => $page
        ->where('externalCoaching.view', 'performance')
        ->where('externalCoaching.updates.total', 60)
        ->has('externalCoaching.updates.data', 10)
        ->where('externalCoaching.updates.prev_page_url', fn (string $url): bool => str_contains($url, "training={$assignment->id}") && str_contains($url, 'view=performance'))
        // Only the rows of the open view are sent.
        ->missing('externalCoaching.days')
        ->missing('externalCoaching.assignments'));
});

test('a training that runs today comes before a planned one', function (): void {
    $org = fullExternalCoachingOrg();
    $running = coachingAssignment($org);
    $running->update(['status' => 'active', 'start_date' => now()->subMonth(), 'end_date' => now()->addMonth()]);
    $planned = coachingAssignment($org, coach: 'Coach B');
    $planned->update(['status' => 'approved', 'start_date' => now()->addMonths(2), 'end_date' => now()->addMonths(3)]);

    $data = externalCoachingOf($running->member_id, ['view' => 'assignments']);

    expect(array_column($data['assignments'], 'id'))->toBe([$running->id, $planned->id]);
});

test('an athlete without external coaching has no months and no percentage', function (): void {
    $member = Member::factory()->create(['organization_id' => fullExternalCoachingOrg()->id]);

    expect(externalCoachingOf($member->id))->toMatchArray([
        'view' => 'attendance',
        'counts' => ['attendance' => 0, 'performance' => 0, 'assignments' => 0],
        'years' => [],
        'months' => [],
        'month' => null,
        'days' => [],
    ])->and(externalCoachingOf($member->id)['summary'])->toMatchArray(['days' => 0, 'percentage' => null]);
});

test('attendance and performance need their own permission, the assignments do not', function (array $permissions, array $views): void {
    $assignment = coachingAssignment(externalCoachingOrg('members.view', ...$permissions));
    attended($assignment, ['present']);
    performanceUpdatesFor($assignment, 1, '2026-04-01');

    $data = externalCoachingOf($assignment->member_id);

    expect(array_keys($data['counts']))->toBe($views)
        ->and($data['view'])->toBe($views[0])
        ->and($data['summary'] !== null)->toBe(in_array('attendance', $views, true));
})->with([
    'neither' => [[], ['assignments']],
    'attendance' => [['external-training-attendances.view'], ['attendance', 'assignments']],
    'performance' => [['external-coach-performance-updates.view'], ['performance', 'assignments']],
]);

test('a viewer cannot open the attendance or the performance through the address', function (string $view): void {
    $assignment = coachingAssignment(externalCoachingOrg('members.view'));
    attended($assignment, ['present']);
    performanceUpdatesFor($assignment, 1, '2026-04-01');

    $this->get(route('members.external-coaching', ['member' => $assignment->member_id, 'view' => $view]))
        ->assertInertia(fn ($page) => $page
            ->where('externalCoaching.view', 'assignments')
            ->where('externalCoaching.summary', null)
            ->has('externalCoaching.assignments', 1)
            ->missing('externalCoaching.months')
            ->missing('externalCoaching.days')
            ->missing('externalCoaching.updates'));
})->with(['attendance', 'performance']);
