<?php

declare(strict_types=1);

namespace App\Services\Performance;

use App\Models\GameLevel;
use App\Models\Participation;
use App\Models\PointScheme;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use stdClass;

/**
 * @phpstan-type RankingRow array{member: array<string, mixed>, groups: array<string, int|null>, participation_count: int, achievement_count: int, award_count: int, GOLD: int, SILVER: int, BRONZE: int, MERIT: int, total_points: int}
 */
class PlayerPointsService
{
    /** What the results can be grouped by, with its id in `joinedResults()`. */
    public const DIMENSIONS = [
        'session' => 'p.session_id',
        'sport' => 'e.sport_id',
        'tier' => 't.tier_id',
        'district' => 'd.id',
        'unit' => 'u.id',
        'member' => 'm.id',
    ];

    private const MEDALS = ['GOLD', 'SILVER', 'BRONZE', 'MERIT'];

    /**
     * Build an audited scoring view over participations, achievements, and awards.
     *
     * @param  array{
     *      member_id?: int|null,
     *      member_ids?: array<int>|null,
     *      session_id?: int|null,
     *      session_ids?: array<int>|null,
     *      sport_id?: int|null,
     *      sport_ids?: array<int>|null,
     *      unit_id?: int|null,
     *      unit_ids?: array<int>|null,
     *      district_ids?: array<int>|null,
     *      tier_id?: int|null,
     *      tier_ids?: array<int>|null,
     *      member_name?: string|null,
     *      pno?: string|null,
     *      from_date?: string|null,
     *      to_date?: string|null
     * }  $filters
     * @return array{
     *     rows: Collection<int, array<string, mixed>>,
     *     totals: array<string, mixed>,
     *     by_session: Collection<int, array<string, mixed>>,
     *     by_sport: Collection<int, array<string, mixed>>,
     *     by_tier: Collection<int, array<string, mixed>>
     * }
     */
    public function run(int $orgId, array $filters = []): array
    {
        $rows = $this->rows($orgId, $this->participationQuery($orgId, $filters));

        return [
            'rows' => $rows,
            'totals' => $this->summaryForRows($rows),
            'by_session' => $this->summariesBySession($rows),
            'by_sport' => $this->summariesBySport($rows),
            'by_tier' => $this->summariesByTier($rows),
        ];
    }

    /**
     * The athletes by their points, best first. With dimensions, an athlete has
     * one row in each group.
     *
     * The database adds up the points: loading every result to do it here needs
     * more time and memory with each season.
     *
     * @param  array<string, mixed>  $filters  Those of `run()`.
     * @param  list<string>  $dimensions  Keys of DIMENSIONS.
     * @return Collection<int, covariant RankingRow>
     */
    public function ranking(int $orgId, array $filters = [], array $dimensions = []): Collection
    {
        $awards = DB::table('participation_awards')
            ->select('participation_id')
            ->selectRaw('COUNT(*) as total')
            ->groupBy('participation_id');

        $query = $this->joinedResults()
            ->leftJoin('achievements as a', 'a.participation_id', '=', 'p.id')
            ->leftJoin('participation_scores as s', fn (JoinClause $join) => $join
                ->on('s.participation_id', '=', 'p.id')
                ->on('s.member_id', '=', 'p.member_id'))
            ->leftJoinSub($awards, 'pa', 'pa.participation_id', '=', 'p.id')
            ->whereIn('p.id', $this->participationQuery($orgId, $filters)->reorder()->select('id'))
            ->select([
                'm.id as member_id', 'm.member_code', 'm.pno', 'm.full_name', 'm.rank',
                'd.id as district_id', 'd.name as district_name', 'u.id as unit_id', 'u.name as unit_name',
            ])
            ->selectRaw('COUNT(*) as participation_count')
            ->selectRaw('COUNT(a.id) as achievement_count')
            ->selectRaw('COALESCE(SUM(pa.total), 0) as award_count')
            ->selectRaw('COALESCE(SUM(s.points), 0) as total_points')
            ->groupBy('m.id', 'd.id', 'u.id');

        foreach (self::MEDALS as $medal) {
            $query->selectRaw("COUNT(CASE WHEN a.medal_type = '{$medal}' THEN 1 END) as \"{$medal}\"");
        }

        foreach ($dimensions as $dimension) {
            $query->addSelect(self::DIMENSIONS[$dimension]." as group_{$dimension}")->groupBy(self::DIMENSIONS[$dimension]);
        }

        return $query
            ->orderByDesc('total_points')
            ->orderByDesc('GOLD')
            ->orderByDesc('SILVER')
            ->orderByDesc('BRONZE')
            ->orderBy('m.full_name')
            ->orderBy('m.id')
            ->get()
            ->map(fn (stdClass $row): array => $this->rankingRow($row, $dimensions));
    }

    /**
     * @param  list<string>  $dimensions
     * @return RankingRow
     */
    private function rankingRow(stdClass $row, array $dimensions): array
    {
        $groups = [];

        foreach ($dimensions as $dimension) {
            $groups[$dimension] = $row->{"group_{$dimension}"};
        }

        return [
            'member' => [
                'id' => $row->member_id,
                'member_code' => $row->member_code,
                'pno' => $row->pno,
                'full_name' => $row->full_name,
                'rank' => $row->rank,
                'district' => $row->district_id === null ? null : ['id' => $row->district_id, 'name' => $row->district_name],
                'unit' => $row->unit_id === null ? null : ['id' => $row->unit_id, 'name' => $row->unit_name],
            ],
            'groups' => $groups,
            'participation_count' => (int) $row->participation_count,
            'achievement_count' => (int) $row->achievement_count,
            'award_count' => (int) $row->award_count,
            'GOLD' => (int) $row->GOLD,
            'SILVER' => (int) $row->SILVER,
            'BRONZE' => (int) $row->BRONZE,
            'MERIT' => (int) $row->MERIT,
            'total_points' => (int) $row->total_points,
        ];
    }

    /**
     * The results behind a number of the ranking.
     *
     * @param  array<string, mixed>  $filters  Those of `run()`.
     * @param  array<string, int|null>  $scope  The id by dimension; null stands for the results without one.
     * @param  string  $metric  The column of the number. Only medals, achievements and awards leave out results.
     * @return Collection<int, array<string, mixed>>
     */
    public function resultsBehind(int $orgId, array $filters, array $scope, string $metric): Collection
    {
        $inScope = $this->joinedResults()->select('p.id');

        foreach ($scope as $dimension => $id) {
            // Without an id, this looks for the results that have none.
            $inScope->where(self::DIMENSIONS[$dimension], $id);
        }

        $query = $this->participationQuery($orgId, $filters)->whereIn('id', $inScope);

        if ($metric === 'achievements') {
            $query->whereHas('achievement');
        } elseif ($metric === 'awards') {
            $query->whereHas('participationAwards', fn (Builder $awards) => $awards->withoutGlobalScopes());
        } elseif (in_array($metric, self::MEDALS, true)) {
            $query->whereHas('achievement', fn (Builder $achievement) => $achievement->where('medal_type', $metric));
        }

        return $this->rows($orgId, $query);
    }

    /** The results (`p`) with everything they can be grouped by. */
    private function joinedResults(): QueryBuilder
    {
        return DB::table('participations as p')
            ->join('members as m', 'm.id', '=', 'p.member_id')
            ->leftJoin('units as u', 'u.id', '=', 'm.current_unit_id')
            ->leftJoin('districts as d', fn (JoinClause $join) => $join->whereRaw('d.id = COALESCE(m.posting_district_id, u.district_id)'))
            ->join('events as e', 'e.id', '=', 'p.event_id')
            ->join('tournaments as t', 't.id', '=', 'e.tournament_id');
    }

    /**
     * @param  Builder<Participation>  $query
     * @return Collection<int, array<string, mixed>>
     */
    private function rows(int $orgId, Builder $query): Collection
    {
        $levels = GameLevel::withoutGlobalScopes()->where('organization_id', $orgId)
            ->pluck(app()->getLocale() === 'en' ? 'name_en' : 'name_hi', 'id');
        $versions = PointScheme::withoutGlobalScopes()->where('organization_id', $orgId)->pluck('version_number', 'id');

        return $query->get()
            ->map(fn (Participation $participation): array => $this->rowForParticipation($participation, $levels, $versions))
            ->values();
    }

    /**
     * @param  array{
     *      member_id?: int|null,
     *      member_ids?: array<int>|null,
     *      session_id?: int|null,
     *      session_ids?: array<int>|null,
     *      sport_id?: int|null,
     *      sport_ids?: array<int>|null,
     *      unit_id?: int|null,
     *      unit_ids?: array<int>|null,
     *      district_ids?: array<int>|null,
     *      tier_id?: int|null,
     *      tier_ids?: array<int>|null,
     *      member_name?: string|null,
     *      pno?: string|null,
     *      from_date?: string|null,
     *      to_date?: string|null
     * }  $filters
     * @return Builder<Participation>
     */
    private function participationQuery(int $orgId, array $filters): Builder
    {
        $memberId = $filters['member_id'] ?? null;
        /** @var array<int> $memberIds */
        $memberIds = array_values(array_filter($filters['member_ids'] ?? [], static fn ($value): bool => is_int($value) || ctype_digit((string) $value)));
        $sessionId = $filters['session_id'] ?? null;
        /** @var array<int> $sessionIds */
        $sessionIds = array_values(array_filter($filters['session_ids'] ?? [], static fn ($value): bool => is_int($value) || ctype_digit((string) $value)));
        $sportId = $filters['sport_id'] ?? null;
        /** @var array<int> $sportIds */
        $sportIds = array_values(array_filter($filters['sport_ids'] ?? [], static fn ($value): bool => is_int($value) || ctype_digit((string) $value)));
        $unitId = $filters['unit_id'] ?? null;
        /** @var array<int> $unitIds */
        $unitIds = array_values(array_filter($filters['unit_ids'] ?? [], static fn ($value): bool => is_int($value) || ctype_digit((string) $value)));
        /** @var array<int> $districtIds */
        $districtIds = array_values(array_filter($filters['district_ids'] ?? [], static fn ($value): bool => is_int($value) || ctype_digit((string) $value)));
        $tierId = $filters['tier_id'] ?? null;
        /** @var array<int> $tierIds */
        $tierIds = array_values(array_filter($filters['tier_ids'] ?? [], static fn ($value): bool => is_int($value) || ctype_digit((string) $value)));
        $memberName = $filters['member_name'] ?? null;
        $pno = $filters['pno'] ?? null;
        $fromDate = $filters['from_date'] ?? null;
        $toDate = $filters['to_date'] ?? null;

        return Participation::query()
            ->with([
                'member' => fn ($query) => $query
                    ->withoutGlobalScopes()
                    ->select([
                        'id',
                        'organization_id',
                        'member_code',
                        'pno',
                        'full_name',
                        'rank',
                        'posting_district_id',
                        'current_unit_id',
                    ]),
                'member.postingDistrict' => fn ($query) => $query
                    ->withoutGlobalScopes()
                    ->select(['id', 'name']),
                'member.currentUnit' => fn ($query) => $query
                    ->withoutGlobalScopes()
                    ->select(['id', 'organization_id', 'name', 'name', 'district_id']),
                'member.currentUnit.district' => fn ($query) => $query
                    ->withoutGlobalScopes()
                    ->select(['id', 'name']),
                'session' => fn ($query) => $query
                    ->withoutGlobalScopes()
                    ->select(['id', 'organization_id', 'name']),
                'event' => fn ($query) => $query
                    ->select(['id', 'tournament_id', 'sport_id', 'name']),
                'event.sport' => fn ($query) => $query
                    ->withoutGlobalScopes()
                    ->select(['id', 'organization_id', 'name', 'name']),
                'event.tournament' => fn ($query) => $query
                    ->withoutGlobalScopes()
                    ->select([
                        'id',
                        'organization_id',
                        'session_id',
                        'tier_id',
                        'sport_id',
                        'competition_id',
                        'game_level_id',
                        'name',
                        'date_from',
                        'deleted_at',
                    ]),
                'event.tournament.tier' => fn ($query) => $query
                    ->select(['id', 'code', 'label_hi', 'label_en', 'weight']),
                'score' => fn ($query) => $query
                    ->select(['id', 'participation_id', 'point_scheme_id', 'game_level_id', 'result', 'points']),
                'achievement' => fn ($query) => $query
                    ->select([
                        'id',
                        'participation_id',
                        'medal_type',
                        'position',
                        'remarks',
                    ]),
                'participationAwards' => fn ($query) => $query
                    ->withoutGlobalScopes()
                    ->select([
                        'id',
                        'organization_id',
                        'participation_id',
                        'award_type',
                        'title',
                        'points_override',
                        'remarks',
                    ]),
            ])
            ->whereHas('member', fn ($query) => $query
                ->withoutGlobalScopes()
                ->where('organization_id', $orgId)
                ->whereNull('deleted_at'))
            ->whereHas('event.tournament', fn ($query) => $query
                ->withoutGlobalScopes()
                ->where('organization_id', $orgId)
                ->whereNull('deleted_at'))
            ->when($memberId, fn (Builder $query) => $query->where('member_id', $memberId))
            ->when($memberIds !== [], fn (Builder $query) => $query->whereIn('member_id', $memberIds))
            ->when($sessionId, fn (Builder $query) => $query->where('session_id', $sessionId))
            ->when($sessionIds !== [], fn (Builder $query) => $query->whereIn('session_id', $sessionIds))
            ->when($sportId, fn (Builder $query) => $query->whereHas('event', fn ($eventQuery) => $eventQuery->where('sport_id', $sportId)))
            ->when($sportIds !== [], fn (Builder $query) => $query->whereHas('event', fn ($eventQuery) => $eventQuery->whereIn('sport_id', $sportIds)))
            ->when($unitId, fn (Builder $query) => $query->whereHas('member', fn ($memberQuery) => $memberQuery
                ->withoutGlobalScopes()
                ->where('organization_id', $orgId)
                ->where('current_unit_id', $unitId)
                ->whereNull('deleted_at')))
            ->when($unitIds !== [], fn (Builder $query) => $query->whereHas('member', fn ($memberQuery) => $memberQuery
                ->withoutGlobalScopes()
                ->where('organization_id', $orgId)
                ->whereIn('current_unit_id', $unitIds)
                ->whereNull('deleted_at')))
            ->when($districtIds !== [], fn (Builder $query) => $query->whereHas('member', function ($memberQuery) use ($districtIds, $orgId): void {
                $memberQuery
                    ->withoutGlobalScopes()
                    ->where('organization_id', $orgId)
                    ->whereNull('deleted_at')
                    ->where(function ($districtQuery) use ($districtIds): void {
                        $districtQuery
                            ->whereIn('posting_district_id', $districtIds)
                            ->orWhereHas('currentUnit', fn ($unitQuery) => $unitQuery->whereIn('district_id', $districtIds));
                    });
            }))
            ->when(is_string($memberName) && $memberName !== '', fn (Builder $query) => $query->whereHas('member', fn ($memberQuery) => $memberQuery
                ->withoutGlobalScopes()
                ->where('organization_id', $orgId)
                ->whereNull('deleted_at')
                ->where(function ($nameQuery) use ($memberName): void {
                    $nameQuery
                        ->whereLike('full_name', "%{$memberName}%")
                        ->orWhereLike('full_name_normalized', "%{$memberName}%")
                        ->orWhereLike('pno', "%{$memberName}%");
                })))
            ->when(is_string($pno) && $pno !== '', fn (Builder $query) => $query->whereHas('member', fn ($memberQuery) => $memberQuery
                ->withoutGlobalScopes()
                ->where('organization_id', $orgId)
                ->whereNull('deleted_at')
                ->whereLike('pno', "%{$pno}%")))
            ->when($tierId, fn (Builder $query) => $query->whereHas('event.tournament', fn ($tournamentQuery) => $tournamentQuery
                ->withoutGlobalScopes()
                ->where('organization_id', $orgId)
                ->where('tier_id', $tierId)
                ->whereNull('deleted_at')))
            ->when($tierIds !== [], fn (Builder $query) => $query->whereHas('event.tournament', fn ($tournamentQuery) => $tournamentQuery
                ->withoutGlobalScopes()
                ->where('organization_id', $orgId)
                ->whereIn('tier_id', $tierIds)
                ->whereNull('deleted_at')))
            ->when(is_string($fromDate) && $fromDate !== '', fn (Builder $query) => $query->whereHas('event.tournament', fn ($tournamentQuery) => $tournamentQuery
                ->withoutGlobalScopes()
                ->where('organization_id', $orgId)
                ->whereDate('date_from', '>=', $fromDate)
                ->whereNull('deleted_at')))
            ->when(is_string($toDate) && $toDate !== '', fn (Builder $query) => $query->whereHas('event.tournament', fn ($tournamentQuery) => $tournamentQuery
                ->withoutGlobalScopes()
                ->where('organization_id', $orgId)
                ->whereDate('date_from', '<=', $toDate)
                ->whereNull('deleted_at')))
            ->orderByDesc('session_id')
            ->orderByDesc('id');
    }

    /**
     * @param  Collection<int, string>  $levels
     * @param  Collection<int, int>  $versions
     * @return array<string, mixed>
     */
    private function rowForParticipation(Participation $participation, Collection $levels, Collection $versions): array
    {
        $member = $participation->member;
        $event = $participation->event;
        $tournament = $event?->tournament;
        $tier = $tournament?->tier;
        $sport = $event?->sport;
        $achievement = $participation->achievement;
        $district = $member?->postingDistrict ?? $member?->currentUnit?->district;

        $awards = $participation->participationAwards
            ->map(fn ($award): array => [
                'id' => $award->id,
                'award_type' => $award->award_type,
                'title' => $award->title,
                'points_override' => $award->points_override,
                'remarks' => $award->remarks,
            ])
            ->values();

        $score = $participation->score;

        return [
            'participation_id' => $participation->id,
            'member' => [
                'id' => $member?->id,
                'member_code' => $member?->member_code,
                'pno' => $member?->pno,
                'full_name' => $member?->full_name,
                'rank' => $member?->rank,
                'district' => $district ? [
                    'id' => $district->id,
                    'name' => $district->name,
                ] : null,
                'unit' => $member?->currentUnit ? [
                    'id' => $member->currentUnit->id,
                    'name' => $member->currentUnit->name,
                ] : null,
            ],
            'session' => [
                'id' => $participation->session?->id,
                'name' => $participation->session?->name,
            ],
            'sport' => $sport ? [
                'id' => $sport->id,
                'name' => $sport->name,
            ] : null,
            'tournament' => $tournament ? [
                'id' => $tournament->id,
                'name' => $tournament->name,
                'date_from' => $tournament->date_from?->toDateString(),
                // A competition always has a level, so it gives the tournament one.
                'has_game_level' => $tournament->game_level_id !== null || $tournament->competition_id !== null,
                'tier' => $tier ? [
                    'id' => $tier->id,
                    'code' => $tier->code,
                    'label_hi' => $tier->label_hi,
                    'label_en' => $tier->label_en,
                    'label' => $tier->label,
                    'weight' => $tier->weight,
                ] : null,
            ] : null,
            'event' => $event ? [
                'id' => $event->id,
                'name' => $event->name,
            ] : null,
            'achievement' => $achievement ? [
                'id' => $achievement->id,
                'medal_type' => $achievement->medal_type,
                'position' => $achievement->position,
                'remarks' => $achievement->remarks,
            ] : null,
            'awards' => $awards->all(),
            'scoring' => [
                'total_points' => $score?->points ?? 0,
                'result' => $score?->result,
                'game_level' => $score ? $levels[$score->game_level_id] ?? null : null,
                'version' => $score ? $versions[$score->point_scheme_id] ?? null : null,
            ],
        ];
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     * @return array<string, mixed>
     */
    private function summaryForRows(Collection $rows): array
    {
        return [
            'points' => (int) $rows->sum('scoring.total_points'),
            'participation_count' => $rows->count(),
            'achievement_count' => $rows->filter(fn (array $row): bool => $row['achievement'] !== null)->count(),
            'award_count' => (int) $rows->sum(fn (array $row): int => count($row['awards'])),
            'medals' => $this->medalCountsForRows($rows),
        ];
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     * @return Collection<int, array<string, mixed>>
     */
    private function summariesBySession(Collection $rows): Collection
    {
        return $rows
            ->groupBy(fn (array $row): string => (string) ($row['session']['id'] ?? '0'))
            ->map(function (Collection $group): array {
                $first = $group->first();

                return [
                    'session' => $first['session'],
                    'points' => (int) $group->sum('scoring.total_points'),
                    'participation_count' => $group->count(),
                    'achievement_count' => $group->filter(fn (array $row): bool => $row['achievement'] !== null)->count(),
                    'award_count' => (int) $group->sum(fn (array $row): int => count($row['awards'])),
                    'medals' => $this->medalCountsForRows($group),
                ];
            })
            ->sortByDesc('points')
            ->values();
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     * @return Collection<int, array<string, mixed>>
     */
    private function summariesBySport(Collection $rows): Collection
    {
        return $rows
            ->groupBy(fn (array $row): string => (string) data_get($row, 'sport.id', 0))
            ->map(function (Collection $group): array {
                $first = $group->first();

                return [
                    'sport' => $first['sport'],
                    'points' => (int) $group->sum('scoring.total_points'),
                    'participation_count' => $group->count(),
                    'achievement_count' => $group->filter(fn (array $row): bool => $row['achievement'] !== null)->count(),
                    'award_count' => (int) $group->sum(fn (array $row): int => count($row['awards'])),
                    'medals' => $this->medalCountsForRows($group),
                ];
            })
            ->sortByDesc('points')
            ->values();
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     * @return Collection<int, array<string, mixed>>
     */
    private function summariesByTier(Collection $rows): Collection
    {
        return $rows
            ->groupBy(fn (array $row): string => (string) data_get($row, 'tournament.tier.id', 0))
            ->map(function (Collection $group): array {
                $first = $group->first();

                return [
                    'tier' => data_get($first, 'tournament.tier'),
                    'points' => (int) $group->sum('scoring.total_points'),
                    'participation_count' => $group->count(),
                    'achievement_count' => $group->filter(fn (array $row): bool => $row['achievement'] !== null)->count(),
                    'award_count' => (int) $group->sum(fn (array $row): int => count($row['awards'])),
                    'medals' => $this->medalCountsForRows($group),
                ];
            })
            ->sortByDesc('points')
            ->values();
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     * @return array{GOLD: int, SILVER: int, BRONZE: int, MERIT: int}
     */
    private function medalCountsForRows(Collection $rows): array
    {
        $counts = array_fill_keys(self::MEDALS, 0);

        foreach ($rows as $row) {
            $medalType = data_get($row, 'achievement.medal_type');

            if (is_string($medalType) && array_key_exists($medalType, $counts)) {
                $counts[$medalType]++;
            }
        }

        return $counts;
    }
}
