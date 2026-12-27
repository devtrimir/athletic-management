<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\RankLabels;
use App\Support\Reports\ExternalCoachingRecords;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Collection;
use stdClass;

/**
 * External Performance Trend: how the scores from external coaches changed, per athlete and sport.
 *
 * The scores of two sports do not compare, so each sport of an athlete has its own row.
 */
class ExternalPerformanceReport implements Report
{
    /** The review statuses after which a score is final. */
    private const ACCEPTED = ['accepted', 'corrected', 'locked'];

    public function __construct(private readonly RankLabels $ranks) {}

    /** @return array<string, list<mixed>> The filters of this report, besides the sport. */
    public static function filterRules(): array
    {
        return [
            'external_coach_id' => ['nullable', 'integer'],
            'posting' => ['nullable', 'string', Posting::RULE],
            'member_name' => ['nullable', 'string', 'max:100'],
            'pno' => ['nullable', 'string', 'max:20'],
            'from_date' => ['nullable', 'date_format:Y-m-d'],
            'to_date' => ['nullable', 'date_format:Y-m-d'],
        ];
    }

    /**
     * The largest drop first, as it needs attention. Athletes with one score have no change and come last.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        return $this->scores($orgId, $filters)
            ->groupBy(fn (stdClass $score): string => "{$score->id}-{$score->sport_id}")
            ->map($this->row(...))
            ->sortBy(fn (array $row): array => [$row['change'] ?? INF, $row['name'], $row['sport']])
            ->values();
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        return [
            new ReportColumn('name', __('Name'), required: true, type: ReportColumn::PROFILE, memberIdPath: 'id'),
            new ReportColumn('pno', __('PNO')),
            new ReportColumn('rank', __('Rank'), format: $this->ranks->label(...)),
            new ReportColumn('posting', __('Posting'), hiddenByDefault: true),
            new ReportColumn('sport', __('Sport')),
            new ReportColumn('coaches', __('External coach')),
            new ReportColumn('first_date', __('First date'), format: ReportColumn::dateText(...)),
            new ReportColumn('first_score', __('First score')),
            new ReportColumn('latest_date', __('Latest date'), format: ReportColumn::dateText(...)),
            new ReportColumn('latest_score', __('Latest score')),
            new ReportColumn('change', __('Change in score')),
            new ReportColumn('average', __('Average score')),
            new ReportColumn('scores', __('Number of scores')),
            new ReportColumn('latest_level', __('Latest level'), format: ReportColumn::codeName(...)),
            new ReportColumn('not_accepted', __('Not accepted yet')),
        ];
    }

    /**
     * The updates with a score, the oldest first.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, stdClass>
     */
    private function scores(int $orgId, array $filters): Collection
    {
        return ExternalCoachingRecords::query('external_coach_performance_updates', 'update_date', $orgId, $filters)
            ->join('sports as s', 's.id', '=', 'a.sport_id')
            ->whereNotNull('a.performance_score')
            ->when($filters['sport_id'] ?? null, fn (Builder $query, int $id): Builder => $query->where('a.sport_id', $id))
            ->orderBy('a.update_date')
            // Two coaches can send a score for the same day.
            ->orderBy('a.id')
            ->get([
                'm.id', 'm.name', 'm.pno', 'm.rank', 'm.posting', 'a.sport_id', 's.name as sport', 'ec.name as coach',
                'a.update_date', 'a.performance_score', 'a.performance_level', 'a.review_status',
            ]);
    }

    /**
     * @param  Collection<int, stdClass>  $scores  Of one athlete in one sport, the oldest first.
     * @return array<string, mixed>
     */
    private function row(Collection $scores): array
    {
        $first = $scores->firstOrFail();
        $latest = $scores->last();

        return [
            'id' => $latest->id,
            'name' => $latest->name,
            'pno' => $latest->pno,
            'rank' => $latest->rank,
            'posting' => $latest->posting,
            'sport' => $latest->sport,
            'coaches' => $scores->pluck('coach')->unique()->values()->all(),
            'first_date' => $first->update_date,
            'first_score' => $first->performance_score,
            'latest_date' => $latest->update_date,
            'latest_score' => $latest->performance_score,
            'change' => $scores->count() > 1 ? $latest->performance_score - $first->performance_score : null,
            'average' => round((float) $scores->avg('performance_score'), 1),
            'scores' => $scores->count(),
            'latest_level' => $latest->performance_level,
            'not_accepted' => $scores->whereNotIn('review_status', self::ACCEPTED)->count(),
        ];
    }
}
