<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Models\District;
use App\Models\Sport;
use App\Models\SportSession;
use App\Models\TournamentTier;
use App\Models\Unit;
use App\Services\Performance\PlayerPointsService;
use App\Support\RankLabels;
use App\Support\Reports\ReportColumn;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;

/**
 * Player Performance Ranking: the athletes by their points, in the chosen groups.
 *
 * @phpstan-import-type RankingRow from PlayerPointsService
 */
class PlayerPerformanceReport implements Report
{
    /** The models with the names of the groups. An athlete is named by the ranking itself. */
    private const GROUP_MODELS = [
        'session' => SportSession::class,
        'sport' => Sport::class,
        'tier' => TournamentTier::class,
        'district' => District::class,
        'unit' => Unit::class,
    ];

    public function __construct(
        private readonly PlayerPointsService $playerPoints,
        private readonly RankLabels $ranks,
    ) {}

    /** @return array<string, list<mixed>> The filters of this report, besides the lists of sessions, sports and so on. */
    public static function filterRules(): array
    {
        $groups = ['overall', ...array_keys(PlayerPointsService::DIMENSIONS)];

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
        $dimensions = $this->dimensions($filters);
        $ranking = $this->playerPoints->ranking($orgId, $filters, $dimensions);
        $names = $this->groupNames($ranking, $dimensions);
        $limit = (int) ($filters['limit'] ?? PHP_INT_MAX);
        $overallPositions = ($filters['ranking_scope'] ?? null) === 'overall'
            ? $this->playerPoints->ranking($orgId, $filters)->pluck('member.id')->flip()
            : null;

        $rows = $this->groups($ranking, $dimensions)
            ->flatMap(fn (Collection $group): array => $this->groupRows($group, $names, $overallPositions, $limit))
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

        return array_values(array_unique(array_intersect($chosen, array_keys(PlayerPointsService::DIMENSIONS))));
    }

    /**
     * The names of the groups, by dimension and id.
     *
     * @param  Collection<int, covariant RankingRow>  $ranking
     * @param  list<string>  $dimensions
     * @return array<string, Collection<int, string>>
     */
    private function groupNames(Collection $ranking, array $dimensions): array
    {
        $names = [];

        foreach ($dimensions as $dimension) {
            $names[$dimension] = $dimension === 'member'
                ? $ranking->pluck('member')->mapWithKeys(fn (array $member): array => [$member['id'] => $this->memberName($member)])
                : self::GROUP_MODELS[$dimension]::withoutGlobalScopes()
                    ->findMany($ranking->pluck("groups.{$dimension}")->unique())
                    ->pluck($dimension === 'tier' ? 'label' : 'name', 'id');
        }

        return $names;
    }

    /**
     * The PNO keeps two athletes of the same name apart.
     *
     * @param  array<string, mixed>  $member
     */
    private function memberName(array $member): string
    {
        return implode('  ·  ', array_filter([$member['full_name'], $member['pno'] ?: $member['member_code']]));
    }

    /**
     * The athletes of each group, or of each subgroup when there are two dimensions.
     *
     * @param  Collection<int, covariant RankingRow>  $ranking
     * @param  list<string>  $dimensions
     * @return Collection<int, Collection<int, covariant RankingRow>>
     */
    private function groups(Collection $ranking, array $dimensions): Collection
    {
        $dimension = array_shift($dimensions);

        if ($dimension === null) {
            return collect([$ranking]);
        }

        // The newest session comes first. Other groups have the most points first.
        return $ranking
            ->groupBy(fn (array $row): string => (string) $row['groups'][$dimension])
            ->sortByDesc(fn (Collection $group, string|int $id): int => $dimension === 'session' ? (int) $id : (int) $group->sum('total_points'))
            ->flatMap(fn (Collection $group): Collection => $this->groups($group, $dimensions));
    }

    /**
     * @param  Collection<int, covariant RankingRow>  $ranking  That of one group.
     * @param  array<string, Collection<int, string>>  $names  Those of the groups, by dimension and id.
     * @param  Collection<int, int>|null  $overallPositions  Index by athlete, when the position is that among all athletes.
     * @return list<array<string, mixed>>
     */
    private function groupRows(Collection $ranking, array $names, ?Collection $overallPositions, int $limit): array
    {
        $rows = $ranking
            ->map(fn (array $row, int $index): array => [
                'rank' => ($overallPositions[$row['member']['id']] ?? $index) + 1,
                ...Arr::except($row, 'groups'),
            ])
            ->filter(fn (array $row): bool => $row['rank'] <= $limit);

        if ($names === [] || $rows->isEmpty()) {
            return $rows->values()->all();
        }

        $ids = $ranking->first()['groups'];
        $section = $this->heading($ids, $names, $rows);
        // Such as "sport=5&session=3", for the results behind a number. An empty id stands for the results without one.
        $group = http_build_query(array_map(fn (?int $id): int|string => $id ?? '', $ids));

        return $rows->map(fn (array $row): array => [...$row, 'section' => $section, 'group' => $group])->values()->all();
    }

    /**
     * Such as "Judo · 2025-26 · Points: 60 · Achievements: 1".
     *
     * @param  array<string, int|null>  $ids  The id of the group by dimension.
     * @param  array<string, Collection<int, string>>  $names
     * @param  Collection<int, array<string, mixed>>  $rows
     */
    private function heading(array $ids, array $names, Collection $rows): string
    {
        $parts = [];

        foreach ($ids as $dimension => $id) {
            $parts[] = $names[$dimension]->get($id) ?? __(ucfirst($dimension)).': '.__('Not set');
        }

        return implode('  ·  ', [
            ...$parts,
            __('Points').': '.$rows->sum('total_points'),
            __('Achievements').': '.$rows->sum('achievement_count'),
        ]);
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
