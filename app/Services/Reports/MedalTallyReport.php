<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Reports\MedalMemberScope;
use App\Support\Reports\MedalsFilters;
use App\Support\Reports\ReportColumn;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/** Medal Tally: the number of medals per tier. */
class MedalTallyReport implements Report
{
    private const BLANK = ['GOLD' => 0, 'SILVER' => 0, 'BRONZE' => 0, 'MERIT' => 0];

    /**
     * One row per tier and a total.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $tiers = $this->tiers($orgId, $filters)->map(fn (array $row): array => [
            ...$row,
            'total' => array_sum(Arr::only($row, array_keys(self::BLANK))),
        ]);

        if ($tiers->isEmpty()) {
            return collect();
        }

        $total = ['is_total' => true, 'tier' => ['label' => __('Total')]];

        foreach ([...array_keys(self::BLANK), 'total', 'display_only'] as $count) {
            $total[$count] = $tiers->sum($count);
        }

        return collect([...$tiers->all(), $total]);
    }

    /**
     * The medals of each tier that has at least one, the highest tier first. A
     * team medal counts once. Medals of `OTHER` tournaments are only shown in
     * `display_only`, not counted.
     *
     * @param  array<string, mixed>  $filters  With `group_by` = `team` only the medals of team events are counted.
     * @return Collection<int, covariant array{tier: array{code: string, label: string, weight: int}, GOLD: int, SILVER: int, BRONZE: int, MERIT: int, display_only: int}>
     */
    public function tiers(int $orgId, array $filters): Collection
    {
        $query = DB::table('achievements as a')
            ->join('participations as p', 'p.id', '=', 'a.participation_id')
            ->leftJoin('members as m', 'm.id', '=', 'p.member_id')
            ->join('events as e', 'e.id', '=', 'p.event_id')
            ->join('tournaments as t', 't.id', '=', 'e.tournament_id')
            ->leftJoin('tournament_tiers as tt', 'tt.id', '=', 't.tier_id')
            ->select([
                'tt.id',
                'tt.code',
                'tt.label_hi',
                'tt.label_en',
                'tt.weight',
                'a.id as achievement_id',
                'a.medal_type',
                'e.id as event_id',
                'e.event_type',
                'p.lineup_member_ids',
                'm.id as member_id',
                'm.member_code',
                'm.pno',
                'm.full_name',
                'm.rank',
                'm.gender',
                'm.player_category',
                'm.player_level',
                'm.current_status',
                'm.current_unit_id',
                'm.posting_district_id',
            ])
            ->where('t.organization_id', $orgId)
            ->whereNull('t.deleted_at')
            ->when(($filters['group_by'] ?? null) === 'team', fn (Builder $query): Builder => $query->where('e.event_type', 'team'))
            ->where(fn ($query) => $query->whereNull('p.member_id')->orWhereNull('m.deleted_at'));

        $rows = MedalsFilters::apply($query, MedalMemberScope::withoutMemberScopedFilters($filters))->get();
        $lineupMembers = MedalMemberScope::lineupMembers($rows);

        return $rows
            ->filter(fn (object $row): bool => MedalMemberScope::rowMatches($row, $lineupMembers, $filters))
            ->unique(fn (object $row): string => $row->event_type === 'team'
                ? 'team:'.$row->event_id.':'.$row->medal_type
                : 'achievement:'.$row->achievement_id)
            ->groupBy(fn (object $row): string => (string) ($row->code ?? 'OTHER'))
            ->map(function (Collection $tierRows): array {
                $first = $tierRows->first();
                $isDisplayOnly = ($first->code ?? 'OTHER') === 'OTHER';
                $counts = self::BLANK;

                if (! $isDisplayOnly) {
                    foreach ($tierRows as $row) {
                        if (isset($counts[$row->medal_type])) {
                            $counts[$row->medal_type]++;
                        }
                    }
                }

                return [
                    'tier' => [
                        'code' => $first->code ?? 'OTHER',
                        'label' => app()->getLocale() === 'en'
                            ? ($first->label_en ?? $first->label_hi ?? __('Other'))
                            : ($first->label_hi ?? $first->label_en ?? __('Other')),
                        'weight' => (int) ($first->weight ?? 0),
                    ],
                    'display_only' => $isDisplayOnly ? $tierRows->count() : 0,
                ] + $counts;
            })
            ->sortByDesc('tier.weight')
            ->values();
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        return [
            new ReportColumn('tier', __('Tier'), 'tier.label', required: true),
            ...ReportColumn::medals(),
            new ReportColumn('total', __('Calculated')),
            new ReportColumn('display_only', __('Display only')),
        ];
    }
}
