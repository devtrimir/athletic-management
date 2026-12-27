<?php

declare(strict_types=1);

namespace App\Support\Members;

use App\Models\ExternalTrainingAttendance;
use App\Models\Member;
use App\Support\Reports\AttendanceDays;
use App\Support\Reports\ExternalCoachingRecords;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use stdClass;

/**
 * The external attendance of one athlete: the numbers of every month, and the days of one month.
 *
 * @phpstan-type Filters array{training: int|null, year: int|null}
 */
class MemberExternalAttendance
{
    private const string MONTH = 'SUBSTR(CAST(attendance_date AS TEXT), 1, 7)';

    /**
     * Every month with a record, the newest first. Rejected records do not count as days,
     * but a month that has nothing else is listed too, so that all records can be found.
     *
     * @param  Filters  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function months(Member $member, array $filters): Collection
    {
        $counted = $this->countedByMonth($member, $filters);
        $rejected = $this->rejectedByMonth($member, $filters);
        $noDays = array_fill_keys([...AttendanceDays::STATUSES, 'pending'], 0);

        return $counted->keys()
            ->merge($rejected->keys())
            ->unique()
            ->sortDesc()
            ->values()
            ->map(fn (string $month): array => [
                ...AttendanceDays::withPercentage([...$noDays, ...$counted->get($month, [])]),
                'month' => $month,
                'label' => Carbon::createFromFormat('!Y-m', $month)->translatedFormat('F Y'),
                'rejected' => $rejected->get($month, 0),
            ]);
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $months
     * @return array<string, mixed> The numbers of all months together.
     */
    public function summary(Collection $months): array
    {
        $totals = [];

        foreach ([...AttendanceDays::STATUSES, 'pending', 'rejected'] as $number) {
            $totals[$number] = $months->sum($number);
        }

        return AttendanceDays::withPercentage($totals);
    }

    /**
     * All records of one month, also the rejected ones.
     *
     * @param  Filters  $filters
     * @return list<array<string, mixed>>
     */
    public function days(Member $member, array $filters, string $month): array
    {
        return ExternalTrainingAttendance::query()
            ->with(['externalCoach:id,name', 'trainingVenue:id,name', 'assignment:id,sport_id', 'assignment.sport:id,name'])
            ->where('member_id', $member->id)
            ->tap(fn ($query) => ExternalCoachingRecords::limit($query, 'attendance_date', $filters))
            ->inMonth(Carbon::createFromFormat('!Y-m', $month))
            ->latest('attendance_date')
            ->latest('id')
            ->get()
            ->map(fn (ExternalTrainingAttendance $attendance): array => [
                'id' => $attendance->id,
                'attendance_date' => $attendance->attendance_date->toDateString(),
                'attendance_status' => $attendance->attendance_status,
                'final_attendance_status' => $attendance->final_attendance_status,
                'geo_status' => $attendance->geo_status,
                'review_status' => $attendance->review_status,
                'distance_from_venue_meters' => $attendance->distance_from_venue_meters,
                'external_coach' => $attendance->externalCoach?->only('name'),
                'training_venue' => $attendance->trainingVenue?->only('name'),
                'sport' => $attendance->assignment?->sport?->only('name'),
            ])
            ->all();
    }

    /**
     * @param  Filters  $filters
     * @return Collection<string, array<string, mixed>>
     */
    private function countedByMonth(Member $member, array $filters): Collection
    {
        $attendances = ExternalCoachingRecords::counted('external_training_attendances', $member->organization_id)
            ->where('member_id', $member->id);
        ExternalCoachingRecords::limit($attendances, 'attendance_date', $filters);

        return AttendanceDays::count($attendances)
            ->selectRaw(self::MONTH.' as month')
            ->groupByRaw(self::MONTH)
            ->get()
            ->keyBy('month')
            ->map(fn (stdClass $counts): array => (array) $counts);
    }

    /**
     * @param  Filters  $filters
     * @return Collection<string, int>
     */
    private function rejectedByMonth(Member $member, array $filters): Collection
    {
        return ExternalTrainingAttendance::query()
            ->where('member_id', $member->id)
            ->where('review_status', 'rejected')
            ->tap(fn ($query) => ExternalCoachingRecords::limit($query, 'attendance_date', $filters))
            ->selectRaw(self::MONTH.' as month, COUNT(*) as total')
            ->groupByRaw(self::MONTH)
            ->toBase()
            ->pluck('total', 'month');
    }
}
