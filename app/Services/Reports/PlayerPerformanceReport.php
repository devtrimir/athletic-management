<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Services\Performance\PlayerPointsService;
use App\Support\RankLabels;
use App\Support\Reports\ReportColumn;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;

/** Player Performance Ranking: the athletes by their points, in the chosen groups. */
class PlayerPerformanceReport implements Report
{
    /** What the athletes can be grouped by, with its place in a result. */
    private const GROUPS = [
        'session' => 'session',
        'sport' => 'sport',
        'tier' => 'tournament.tier',
        'district' => 'member.district',
        'unit' => 'member.unit',
        'member' => 'member',
    ];

    public function __construct(
        private readonly PlayerPointsService $playerPoints,
        private readonly RankLabels $ranks,
    ) {}

    /** @return array<string, list<mixed>> The filters of this report, besides the lists of sessions, sports and so on. */
    public static function filterRules(): array
    {
        $groups = ['overall', ...array_keys(self::GROUPS)];

        return [
            'limit' => ['nullable', 'integer', 'min:1', 'max:500'],
            'member_name' => ['nullable', 'string', 'max:100'],
            'pno' => ['nullable', 'string', 'max:20'],
            'from_date' => ['nullable', 'date'],
            'to_date' => ['nullable', 'date', 'after_or_equal:from_date'],
            'group_by' => ['nullable', 'string', Rule::in($groups)],
            'subgroup_by' => ['nullable', 'string', Rule::in(['none', ...$groups])],
            'ranking_scope' => ['nullable', 'string', 'in:overall,within_group'],
        ];
    }

    /**
     * The ranked athletes of each group, and a total. With a limit, only the
     * athletes up to that position are listed and counted.
     *
     * @param  array<string, mixed>  $filters  Those of PlayerPointsService and of `filterRules()`.
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        /** @var Collection<int, array<string, mixed>> $results */
        $results = $this->playerPoints->run($orgId, $filters)['rows'];
        $dimensions = $this->dimensions($filters);
        $limit = (int) ($filters['limit'] ?? PHP_INT_MAX);
        $overallPositions = ($filters['ranking_scope'] ?? null) === 'overall'
            ? $this->playerPoints->summariesByMember($results)->pluck('member.id')->flip()
            : null;

        $rows = $this->groups($results, $dimensions)
            ->flatMap(fn (Collection $group): array => $this->groupRows($group, $dimensions, $overallPositions, $limit))
            ->values();

        return $rows->isEmpty() ? $rows : $rows->push($this->totalRow($rows));
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return list<string> The group and the subgroup, as far as they are chosen.
     */
    private function dimensions(array $filters): array
    {
        $chosen = [$filters['group_by'] ?? null, $filters['subgroup_by'] ?? null];

        return array_values(array_unique(array_intersect($chosen, array_keys(self::GROUPS))));
    }

    /**
     * The results of each group, or of each subgroup when there are two dimensions.
     *
     * @param  Collection<int, array<string, mixed>>  $results
     * @param  list<string>  $dimensions
     * @return Collection<int, Collection<int, array<string, mixed>>>
     */
    private function groups(Collection $results, array $dimensions): Collection
    {
        $dimension = array_shift($dimensions);

        if ($dimension === null) {
            return collect([$results]);
        }

        $groups = $results->groupBy(fn (array $result): string => (string) $this->dimensionId($result, $dimension));

        // The results come with the newest session first. Other groups have the most points first.
        if ($dimension !== 'session') {
            $groups = $groups->sortByDesc(fn (Collection $group): int => (int) $group->sum('scoring.total_points'));
        }

        return $groups->flatMap(fn (Collection $group): Collection => $this->groups($group, $dimensions));
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $results  Those of one group.
     * @param  list<string>  $dimensions
     * @param  Collection<int, int>|null  $overallPositions  Index by athlete, when the position is that among all athletes.
     * @return list<array<string, mixed>>
     */
    private function groupRows(Collection $results, array $dimensions, ?Collection $overallPositions, int $limit): array
    {
        /** @var Collection<int, array<string, mixed>> $rows */
        $rows = $this->playerPoints->summariesByMember($results)
            ->map(fn (array $summary, int $index): array => [
                'rank' => ($overallPositions[$summary['member']['id']] ?? $index) + 1,
                'member' => $summary['member'],
                'participation_count' => $summary['participation_count'],
                'achievement_count' => $summary['achievement_count'],
                'award_count' => $summary['award_count'],
                'GOLD' => $summary['medals']['GOLD'],
                'SILVER' => $summary['medals']['SILVER'],
                'BRONZE' => $summary['medals']['BRONZE'],
                'MERIT' => $summary['medals']['MERIT'],
                'total_points' => $summary['points'],
            ])
            ->filter(fn (array $row): bool => $row['rank'] <= $limit);

        if ($dimensions === []) {
            return $rows->values()->all();
        }

        $firstResult = $results->first();
        $section = $this->heading($firstResult, $dimensions, $rows);
        $group = $this->groupQuery($firstResult, $dimensions);

        return $rows->map(fn (array $row): array => [...$row, 'section' => $section, 'group' => $group])->values()->all();
    }

    /**
     * Such as "Judo · 2025-26 · Points: 60 · Achievements: 1".
     *
     * @param  array<string, mixed>  $result
     * @param  list<string>  $dimensions
     * @param  Collection<int, array<string, mixed>>  $rows
     */
    private function heading(array $result, array $dimensions, Collection $rows): string
    {
        $names = array_map(fn (string $dimension): string => $this->dimensionName($result, $dimension), $dimensions);

        return implode('  ·  ', [
            ...$names,
            __('Points').': '.$rows->sum('total_points'),
            __('Achievements').': '.$rows->sum('achievement_count'),
        ]);
    }

    /**
     * The ids of the group, such as "sport=5&session=3", for the results behind
     * a number. An empty id stands for the results without one.
     *
     * @param  array<string, mixed>  $result
     * @param  list<string>  $dimensions
     */
    private function groupQuery(array $result, array $dimensions): string
    {
        $ids = [];

        foreach ($dimensions as $dimension) {
            $ids[$dimension] = $this->dimensionId($result, $dimension) ?? '';
        }

        return http_build_query($ids);
    }

    /** @param  array<string, mixed>  $result */
    private function dimensionId(array $result, string $dimension): ?int
    {
        return data_get($result, self::GROUPS[$dimension].'.id');
    }

    /** @param  array<string, mixed>  $result */
    private function dimensionName(array $result, string $dimension): string
    {
        $record = data_get($result, self::GROUPS[$dimension]) ?? [];

        // The PNO keeps two athletes of the same name apart.
        $name = match ($dimension) {
            'tier' => $record['label'] ?? null,
            'member' => implode('  ·  ', array_filter([$record['full_name'], $record['pno'] ?: $record['member_code']])),
            default => $record['name'] ?? null,
        };

        return $name ?? __(ucfirst($dimension)).': '.__('Not set');
    }

    /**
     * Medals have no total: a team medal counts once for each player, so it would not agree with the Medal Tally.
     *
     * @param  Collection<int, array<string, mixed>>  $rows
     * @return array<string, mixed>
     */
    private function totalRow(Collection $rows): array
    {
        return [
            'is_total' => true,
            'member' => ['full_name' => __('Total')],
            'participation_count' => $rows->sum('participation_count'),
            'achievement_count' => $rows->sum('achievement_count'),
            'award_count' => $rows->sum('award_count'),
            'total_points' => $rows->sum('total_points'),
        ];
    }

    /**
     * The keys of the numbers are the metrics of the drill-down.
     *
     * @return list<ReportColumn>
     */
    public function columns(array $filters): array
    {
        return [
            new ReportColumn('position', __('Position'), 'rank'),
            new ReportColumn('member', __('Name'), 'member.full_name', required: true, type: ReportColumn::PROFILE),
            new ReportColumn('pno', __('PNO'), 'member.pno'),
            new ReportColumn('rank', __('Rank'), 'member.rank', format: $this->ranks->label(...)),
            new ReportColumn('district', __('District'), 'member.district.name'),
            new ReportColumn('unit', __('Unit'), 'member.unit.name'),
            new ReportColumn('participations', __('Participations'), 'participation_count', type: ReportColumn::RESULTS),
            new ReportColumn('achievements', __('Achievements'), 'achievement_count', type: ReportColumn::RESULTS),
            new ReportColumn('awards', __('Awards'), 'award_count', type: ReportColumn::RESULTS),
            ...ReportColumn::medals(ReportColumn::RESULTS),
            new ReportColumn('points', __('Points'), 'total_points', type: ReportColumn::RESULTS),
        ];
    }
}
