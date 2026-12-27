<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Models\ExternalCoach;
use App\Models\TrainingVenue;
use App\Support\RankLabels;
use App\Support\Reports\Athletes;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use stdClass;

/**
 * External Attendance Summary: the attendance at external coaching per athlete, coach or venue.
 *
 * A day counts with the status after the review. Rejected records do not count.
 */
class ExternalAttendanceReport implements Report
{
    public const BY_ATHLETE = 'athlete';

    public const BY_COACH = 'coach';

    public const BY_VENUE = 'venue';

    /** The id of each row, and what else is shown of it. */
    private const GROUPS = [
        self::BY_ATHLETE => ['m.id', 'm.name', 'm.pno', 'm.rank', 'm.posting'],
        self::BY_COACH => ['ec.id', 'ec.name'],
        self::BY_VENUE => ['v.id', 'v.name'],
    ];

    /** The statuses that make up the days. "not_marked" is left out: nothing is known about that day. */
    private const DAY_STATUSES = ['present', 'late', 'absent', 'excused'];

    public function __construct(private readonly RankLabels $ranks) {}

    /** @return array<string, list<mixed>> The filters of this report, besides the sport. */
    public static function filterRules(): array
    {
        return [
            'group_by' => ['nullable', 'string', Rule::in(array_keys(self::GROUPS))],
            'external_coach_id' => ['nullable', 'integer'],
            'training_venue_id' => ['nullable', 'integer'],
            'posting' => ['nullable', 'string', Posting::RULE],
            'member_name' => ['nullable', 'string', 'max:100'],
            'pno' => ['nullable', 'string', 'max:20'],
            'from_date' => ['nullable', 'date_format:Y-m-d'],
            'to_date' => ['nullable', 'date_format:Y-m-d'],
        ];
    }

    /** @return list<array{value: string, label: string}> */
    public static function coachOptions(int $orgId): array
    {
        return self::options(ExternalCoach::query()->where('organization_id', $orgId)->orderBy('name')->pluck('name', 'id'));
    }

    /** @return list<array{value: string, label: string}> */
    public static function venueOptions(int $orgId): array
    {
        return self::options(TrainingVenue::query()->where('organization_id', $orgId)->orderBy('name')->pluck('name', 'id'));
    }

    /**
     * The lowest attendance first, as it needs attention, and a total.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $group = self::GROUPS[$filters['group_by'] ?? self::BY_ATHLETE];
        $attendances = $this->attendances($orgId, $filters);
        $names = $this->names(clone $attendances, $group[0]);

        $rows = $this->count(clone $attendances)
            ->addSelect($group)
            ->groupBy($group)
            ->get()
            ->map(fn (stdClass $row): array => [...$this->row($row), ...$names[$row->id]])
            ->sort(fn (array $a, array $b): int => [$a['percentage'] === null, $a['percentage']] <=> [$b['percentage'] === null, $b['percentage']]
                ?: strcmp($a['name'], $b['name']))
            ->values();

        if ($rows->isEmpty()) {
            return $rows;
        }

        return $rows->push([
            ...$this->row($this->count($attendances)->sole()),
            'is_total' => true,
            'name' => __('Total'),
        ]);
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        $sports = new ReportColumn('sports', __('Sport'));
        $coaches = new ReportColumn('coaches', __('External coach'));
        $athletes = new ReportColumn('athletes', __('Athletes'));

        $groupColumns = match ($filters['group_by'] ?? self::BY_ATHLETE) {
            self::BY_COACH => [
                new ReportColumn('name', __('External coach'), required: true),
                $sports,
                new ReportColumn('venues', __('Training venue')),
                $athletes,
            ],
            self::BY_VENUE => [new ReportColumn('name', __('Training venue'), required: true), $sports, $coaches, $athletes],
            default => [
                new ReportColumn('name', __('Name'), required: true, type: ReportColumn::PROFILE, memberIdPath: 'id'),
                new ReportColumn('pno', __('PNO')),
                new ReportColumn('rank', __('Rank'), format: $this->ranks->label(...)),
                new ReportColumn('posting', __('Posting'), hiddenByDefault: true),
                $sports,
                $coaches,
                new ReportColumn('venues', __('Training venue'), hiddenByDefault: true),
            ],
        };

        return [
            ...$groupColumns,
            new ReportColumn('days', __('Days marked')),
            new ReportColumn('present', __('Present')),
            new ReportColumn('late', __('Late')),
            new ReportColumn('absent', __('Absent')),
            new ReportColumn('excused', __('Excused')),
            new ReportColumn('percentage', __('Attendance %')),
            new ReportColumn('pending', __('Pending review')),
            new ReportColumn('not_marked', __('Not marked'), hiddenByDefault: true),
        ];
    }

    /**
     * The records that count. Those of a coach or venue that was deleted later stay.
     *
     * @param  array<string, mixed>  $filters
     */
    private function attendances(int $orgId, array $filters): Builder
    {
        // The sport is the one of the coaching, not one of the other sports of the athlete.
        $athletes = Athletes::query($orgId, Arr::except($filters, 'sport_id'));

        return DB::table('external_training_attendances as a')
            ->joinSub($athletes, 'm', 'm.id', '=', 'a.member_id')
            ->join('external_coaches as ec', 'ec.id', '=', 'a.external_coach_id')
            ->join('training_venues as v', 'v.id', '=', 'a.training_venue_id')
            ->join('external_coaching_assignments as ea', 'ea.id', '=', 'a.external_coaching_assignment_id')
            ->leftJoin('sports as s', 's.id', '=', 'ea.sport_id')
            ->where('a.organization_id', $orgId)
            ->whereNull('a.deleted_at')
            ->where('a.review_status', '<>', 'rejected')
            ->when($filters['sport_id'] ?? null, fn (Builder $query, int $id): Builder => $query->where('ea.sport_id', $id))
            ->when($filters['external_coach_id'] ?? null, fn (Builder $query, int $id): Builder => $query->where('a.external_coach_id', $id))
            ->when($filters['training_venue_id'] ?? null, fn (Builder $query, int $id): Builder => $query->where('a.training_venue_id', $id))
            ->when($filters['from_date'] ?? null, fn (Builder $query, string $date): Builder => $query->whereDate('a.attendance_date', '>=', $date))
            ->when($filters['to_date'] ?? null, fn (Builder $query, string $date): Builder => $query->whereDate('a.attendance_date', '<=', $date));
    }

    /** Adds the numbers. A correction by the reviewer replaces the status the coach sent. */
    private function count(Builder $attendances): Builder
    {
        $attendances
            ->selectRaw('COUNT(DISTINCT m.id) as athletes')
            ->selectRaw("SUM(CASE WHEN a.review_status = 'pending' THEN 1 ELSE 0 END) as pending");

        foreach ([...self::DAY_STATUSES, 'not_marked'] as $status) {
            $attendances->selectRaw("SUM(CASE WHEN COALESCE(a.corrected_attendance_status, a.attendance_status) = '{$status}' THEN 1 ELSE 0 END) as {$status}");
        }

        return $attendances;
    }

    /** @return array<string, mixed> The counted row with its days and percentage. */
    private function row(stdClass $counts): array
    {
        $attended = $counts->present + $counts->late;
        // An excused day is neither for nor against the athlete.
        $expected = $attended + $counts->absent;

        return [
            ...(array) $counts,
            'days' => $expected + $counts->excused,
            'percentage' => $expected === 0 ? null : round($attended / $expected * 100, 1),
        ];
    }

    /**
     * The sports, coaches and venues of each row.
     *
     * @return array<int, array{sports: list<string>, coaches: list<string>, venues: list<string>}>
     */
    private function names(Builder $attendances, string $idColumn): array
    {
        $unique = fn (Collection $rows, string $column): array => $rows->pluck($column)->filter()->unique()->sort()->values()->all();

        return $attendances
            ->distinct()
            ->get(["{$idColumn} as id", 's.name as sport', 'ec.name as coach', 'v.name as venue'])
            ->groupBy('id')
            ->map(fn (Collection $rows): array => [
                'sports' => $unique($rows, 'sport'),
                'coaches' => $unique($rows, 'coach'),
                'venues' => $unique($rows, 'venue'),
            ])
            ->all();
    }

    /**
     * @param  Collection<int, string>  $names
     * @return list<array{value: string, label: string}>
     */
    private static function options(Collection $names): array
    {
        return $names->map(fn (string $name, int $id): array => ['value' => (string) $id, 'label' => $name])->values()->all();
    }
}
