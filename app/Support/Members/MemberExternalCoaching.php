<?php

declare(strict_types=1);

namespace App\Support\Members;

use App\Models\ExternalCoachingAssignment;
use App\Models\ExternalCoachPerformanceUpdate;
use App\Models\ExternalTrainingAttendance;
use App\Models\Member;
use App\Support\Reports\AttendanceDays;
use App\Support\Reports\ExternalCoachingRecords;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Gate;
use stdClass;

/** The external coaching of one athlete, for the profile page and its print. */
class MemberExternalCoaching
{
    /**
     * Attendance and performance have permissions of their own, as in their lists.
     * Without the permission they are left out, so that the page does not look as if there were none.
     *
     * @return array<string, mixed>
     */
    public function forMember(Member $member): array
    {
        $data = ['assignments' => $this->assignments($member)];

        if (Gate::allows('viewAny', ExternalTrainingAttendance::class)) {
            $months = $this->attendanceMonths($member);

            $data['attendances'] = $this->attendances($member);
            $data['attendanceMonths'] = $months->all();
            $data['attendanceSummary'] = $this->attendanceSummary($months);
        }

        if (Gate::allows('viewAny', ExternalCoachPerformanceUpdate::class)) {
            $data['performanceUpdates'] = $this->performanceUpdates($member);
        }

        return $data;
    }

    /** @return list<array<string, mixed>> */
    public function assignments(Member $member): array
    {
        return ExternalCoachingAssignment::query()
            ->with(['externalCoach:id,name', 'trainingVenue:id,name', 'sport:id,name'])
            ->where('member_id', $member->id)
            ->latest('start_date')
            ->get()
            ->map(fn (ExternalCoachingAssignment $assignment): array => [
                'id' => $assignment->id,
                'start_date' => $assignment->start_date?->toDateString(),
                'end_date' => $assignment->end_date?->toDateString(),
                'status' => $assignment->status,
                'attendance_mode' => $assignment->attendance_mode,
                'external_coach' => $assignment->externalCoach?->only(['id', 'name']),
                'training_venue' => $assignment->trainingVenue?->only(['id', 'name']),
                'sport' => $assignment->sport?->only(['id', 'name']),
            ])
            ->all();
    }

    /**
     * The days of each month with attendance, the newest month first.
     *
     * @return Collection<int, array<string, mixed>>
     */
    private function attendanceMonths(Member $member): Collection
    {
        $month = 'SUBSTR(CAST(a.attendance_date AS TEXT), 1, 7)';
        $attendances = ExternalCoachingRecords::counted('external_training_attendances', $member->organization_id)
            ->where('a.member_id', $member->id);

        return AttendanceDays::count($attendances)
            ->selectRaw("{$month} as month")
            ->groupByRaw($month)
            ->orderByDesc('month')
            ->get()
            ->map(fn (stdClass $counts): array => AttendanceDays::withPercentage((array) $counts));
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $months
     * @return array<string, mixed> The days of all months together.
     */
    private function attendanceSummary(Collection $months): array
    {
        $totals = [];

        foreach ([...AttendanceDays::STATUSES, 'pending'] as $number) {
            $totals[$number] = $months->sum($number);
        }

        return AttendanceDays::withPercentage($totals);
    }

    /** @return list<array<string, mixed>> */
    private function attendances(Member $member): array
    {
        return ExternalTrainingAttendance::query()
            ->with(['externalCoach:id,name', 'trainingVenue:id,name', 'assignment:id,sport_id', 'assignment.sport:id,name'])
            ->where('member_id', $member->id)
            ->latest('attendance_date')
            ->limit(50)
            ->get()
            ->map(fn (ExternalTrainingAttendance $attendance): array => [
                'id' => $attendance->id,
                'attendance_date' => $attendance->attendance_date?->toDateString(),
                'attendance_status' => $attendance->attendance_status,
                'final_attendance_status' => $attendance->final_attendance_status,
                'geo_status' => $attendance->geo_status,
                'review_status' => $attendance->review_status,
                'distance_from_venue_meters' => $attendance->distance_from_venue_meters,
                'flag_reason' => $attendance->flag_reason,
                'external_coach' => $attendance->externalCoach?->only('name'),
                'training_venue' => $attendance->trainingVenue?->only('name'),
                'sport' => $attendance->assignment?->sport?->only('name'),
            ])
            ->all();
    }

    /** @return list<array<string, mixed>> */
    private function performanceUpdates(Member $member): array
    {
        return ExternalCoachPerformanceUpdate::query()
            ->with(['externalCoach:id,name', 'sport:id,name'])
            ->where('member_id', $member->id)
            ->latest('update_date')
            ->limit(50)
            ->get()
            ->map(fn (ExternalCoachPerformanceUpdate $update): array => [
                'id' => $update->id,
                'update_date' => $update->update_date?->toDateString(),
                'performance_level' => $update->performance_level,
                'performance_score' => $update->performance_score,
                'training_summary' => $update->training_summary,
                'review_status' => $update->review_status,
                'external_coach' => $update->externalCoach?->only('name'),
                'sport' => $update->sport?->only('name'),
            ])
            ->all();
    }
}
