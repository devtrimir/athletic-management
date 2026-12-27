<?php

declare(strict_types=1);

namespace App\Support\Reports;

use Illuminate\Database\Query\Builder;

/** Counts the days of external attendance, the same way in the report and on the page of the athlete. */
class AttendanceDays
{
    /** "not_marked" is counted, but is not one of the days: nothing is known about that day. */
    public const array STATUSES = ['present', 'late', 'absent', 'excused', 'not_marked'];

    /**
     * Adds the numbers to a query of `ExternalCoachingRecords`.
     * A correction by the reviewer replaces the status the coach sent.
     */
    public static function count(Builder $attendances): Builder
    {
        $attendances->selectRaw("SUM(CASE WHEN a.review_status = 'pending' THEN 1 ELSE 0 END) as pending");

        foreach (self::STATUSES as $status) {
            $attendances->selectRaw("SUM(CASE WHEN COALESCE(a.corrected_attendance_status, a.attendance_status) = '{$status}' THEN 1 ELSE 0 END) as {$status}");
        }

        return $attendances;
    }

    /**
     * @param  array<string, mixed>  $counts  The numbers of `count()`, and anything else that belongs to the row.
     * @return array<string, mixed> The same with the days and the percentage.
     */
    public static function withPercentage(array $counts): array
    {
        $attended = $counts['present'] + $counts['late'];
        // An excused day is neither for nor against the athlete.
        $expected = $attended + $counts['absent'];

        return [
            ...$counts,
            'days' => $expected + $counts['excused'],
            'percentage' => $expected === 0 ? null : round($attended / $expected * 100, 1),
        ];
    }
}
