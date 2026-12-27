<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Reports\ReportColumn;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use stdClass;

/** Sports Calendar Status: the planned competitions of each year, and whether their report has arrived. */
class SportsCalendarReport implements Report
{
    public const BY_COMPETITION = 'competition';

    public const BY_YEAR = 'year';

    public const ARRIVED = 'REPORT_ARRIVED';

    public const NOT_ARRIVED = 'REPORT_NOT_ARRIVED';

    public const STATUSES = [self::ARRIVED, self::NOT_ARRIVED];

    /** @return array<string, list<mixed>> */
    public static function filterRules(): array
    {
        return [
            'group_by' => ['nullable', 'string', Rule::in([self::BY_COMPETITION, self::BY_YEAR])],
            'year' => ['nullable', 'integer'],
            'status' => ['nullable', 'string', Rule::in(self::STATUSES)],
        ];
    }

    /** @return list<array{value: string, label: string}> The years with competitions, the newest first. */
    public static function yearOptions(int $orgId): array
    {
        return self::calendar($orgId)
            ->distinct()
            ->orderByDesc('year')
            ->pluck('year')
            ->map(fn (int $year): array => ['value' => (string) $year, 'label' => (string) $year])
            ->all();
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $competitions = $this->competitions($orgId, $filters);

        return ($filters['group_by'] ?? null) === self::BY_YEAR
            ? $this->years($competitions)
            : $competitions->map(fn (stdClass $competition): array => [
                ...(array) $competition,
                'section' => (string) $competition->year,
                'status' => $competition->report_arrived ? self::ARRIVED : self::NOT_ARRIVED,
            ]);
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        if (($filters['group_by'] ?? null) === self::BY_YEAR) {
            return [
                new ReportColumn('year', __('Year'), required: true),
                new ReportColumn('planned', __('Planned competitions')),
                new ReportColumn('arrived', __('Reports arrived')),
                new ReportColumn('not_arrived', __('Reports not arrived')),
                new ReportColumn('percentage', __('Reports arrived %')),
            ];
        }

        return [
            new ReportColumn('competition_name', __('Competition'), required: true),
            new ReportColumn('proposed_month', __('Inter-unit / District competition month')),
            new ReportColumn('proposed_month_annual', __('UP Police annual competition month')),
            new ReportColumn('proposed_venue', __('Proposed venue')),
            new ReportColumn('status', __('Report status'), format: ReportColumn::codeName(...)),
        ];
    }

    private static function calendar(int $orgId): Builder
    {
        return DB::table('sports_calendars')->where('organization_id', $orgId)->whereNull('deleted_at');
    }

    /**
     * The newest year first. The months are free text, such as "First week of March", so they
     * can not be sorted: within a year the competitions keep the order in which they were added.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, stdClass>
     */
    private function competitions(int $orgId, array $filters): Collection
    {
        return self::calendar($orgId)
            ->when($filters['year'] ?? null, fn (Builder $query, int $year): Builder => $query->where('year', $year))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status): Builder => $query->where('report_arrived', $status === self::ARRIVED))
            ->orderByDesc('year')
            ->orderBy('id')
            ->get(['year', 'competition_name', 'proposed_month', 'proposed_month_annual', 'proposed_venue', 'report_arrived']);
    }

    /**
     * One row per year and a total.
     *
     * @param  Collection<int, stdClass>  $competitions
     * @return Collection<int, covariant array<string, mixed>>
     */
    private function years(Collection $competitions): Collection
    {
        if ($competitions->isEmpty()) {
            return collect();
        }

        $years = $competitions
            ->groupBy('year')
            ->map(fn (Collection $ofYear, int $year): array => ['year' => $year, ...$this->count($ofYear)]);

        return collect([
            ...$years->values(),
            ['is_total' => true, 'year' => __('Total'), ...$this->count($competitions)],
        ]);
    }

    /**
     * @param  Collection<int, stdClass>  $competitions  At least one.
     * @return array{planned: int, arrived: int, not_arrived: int, percentage: float}
     */
    private function count(Collection $competitions): array
    {
        $planned = $competitions->count();
        $arrived = $competitions->filter(fn (stdClass $competition): bool => (bool) $competition->report_arrived)->count();

        return [
            'planned' => $planned,
            'arrived' => $arrived,
            'not_arrived' => $planned - $arrived,
            'percentage' => round($arrived / $planned * 100, 1),
        ];
    }
}
