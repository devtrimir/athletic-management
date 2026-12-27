<?php

declare(strict_types=1);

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

/** @return array<string, mixed> What the signed-in user gets on the tab of this athlete. */
function externalCoachingOf(int $memberId): array
{
    return app(MemberExternalCoaching::class)->forMember(Member::findOrFail($memberId));
}

test('all days are counted, also when there are more than the list shows', function (): void {
    $org = externalCoachingOrg('external-training-attendances.view', 'external-coach-performance-updates.view');
    $assignment = coachingAssignment($org);
    // 1 January to 19 July: 150 present and 50 absent.
    attended($assignment, [...array_fill(0, 150, 'present'), ...array_fill(0, 50, 'absent')], firstDay: '2026-01-01');

    $data = externalCoachingOf($assignment->member_id);

    expect($data['attendanceSummary'])->toMatchArray(['days' => 200, 'present' => 150, 'absent' => 50, 'percentage' => 75.0])
        ->and(array_column($data['attendanceMonths'], 'month'))
        ->toBe(['2026-07', '2026-06', '2026-05', '2026-04', '2026-03', '2026-02', '2026-01'])
        ->and(array_column($data['attendanceMonths'], 'days'))->toBe([19, 30, 31, 30, 31, 28, 31]);
});

test('the numbers are the same as in the attendance report', function (): void {
    $org = externalCoachingOrg('external-training-attendances.view', 'external-coach-performance-updates.view');
    $assignment = coachingAssignment($org);
    attended($assignment, ['present', 'late', 'absent', 'excused', 'not_marked']);
    attended($assignment, ['absent'], ['review_status' => 'corrected', 'corrected_attendance_status' => 'present'], '2026-04-01');
    attended($assignment, ['present'], ['review_status' => 'pending'], '2026-04-02');
    attended($assignment, ['absent'], ['review_status' => 'rejected'], '2026-04-03');
    attended($assignment, ['absent'], ['deleted_at' => now()], '2026-04-04');

    $summary = externalCoachingOf($assignment->member_id)['attendanceSummary'];
    $report = ReportTable::build(app(ExternalAttendanceReport::class), $org->id, [])->rows[0]['cells'];

    expect($summary)->toMatchArray(['days' => 6, 'present' => 3, 'late' => 1, 'absent' => 1, 'excused' => 1, 'not_marked' => 1, 'pending' => 1, 'percentage' => 80.0])
        ->and($report)->toMatchArray($summary);
});

test('two trainings on the same day count as two, and other athletes do not count', function (): void {
    $org = externalCoachingOrg('external-training-attendances.view', 'external-coach-performance-updates.view');
    $assignment = coachingAssignment($org);
    attended($assignment, ['present']);
    attended(coachingAssignment($org, coach: 'Coach B'), ['absent']);
    attended(coachingAssignment($org, 'Bina'), ['absent']);

    $data = externalCoachingOf($assignment->member_id);

    expect($data['attendanceSummary'])->toMatchArray(['days' => 2, 'percentage' => 50.0])
        ->and($data['assignments'])->toHaveCount(2);
});

test('an athlete without external coaching has no months and no percentage', function (): void {
    $org = externalCoachingOrg('external-training-attendances.view', 'external-coach-performance-updates.view');
    $member = Member::factory()->create(['organization_id' => $org->id]);

    expect(externalCoachingOf($member->id))->toMatchArray([
        'assignments' => [],
        'attendances' => [],
        'attendanceMonths' => [],
        'performanceUpdates' => [],
    ])->and(externalCoachingOf($member->id)['attendanceSummary'])->toMatchArray(['days' => 0, 'percentage' => null]);
});

test('attendance and performance need their own permission, the assignments do not', function (array $permissions, array $keys): void {
    $org = externalCoachingOrg('members.view', ...$permissions);
    $assignment = coachingAssignment($org);
    attended($assignment, ['present']);
    ExternalCoachPerformanceUpdate::factory()->create([
        'organization_id' => $org->id,
        'external_coaching_assignment_id' => $assignment->id,
        'member_id' => $assignment->member_id,
        'external_coach_id' => $assignment->external_coach_id,
        'sport_id' => $assignment->sport_id,
    ]);

    expect(array_keys(externalCoachingOf($assignment->member_id)))->toBe(['assignments', ...$keys]);
})->with([
    'neither' => [[], []],
    'attendance' => [['external-training-attendances.view'], ['attendances', 'attendanceMonths', 'attendanceSummary']],
    'performance' => [['external-coach-performance-updates.view'], ['performanceUpdates']],
]);

test('the page of the athlete leaves out what a viewer may not see', function (): void {
    $user = rcUser('members.view');
    $assignment = coachingAssignment(Organization::findOrFail($user->organization_id));
    attended($assignment, ['present']);

    $this->actingAs($user)
        ->get(route('members.external-coaching', $assignment->member_id))
        ->assertInertia(fn ($page) => $page
            ->has('externalCoaching.assignments', 1)
            ->missing('externalCoaching.attendances')
            ->missing('externalCoaching.attendanceSummary')
            ->missing('externalCoaching.performanceUpdates'));
});
