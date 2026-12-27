<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Reports\Participations;
use App\Support\Reports\ReportColumn;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use stdClass;

/** Participation Report: who played where, also without a medal, or the numbers per athlete, sport or tournament. */
class ParticipationReport implements Report
{
    /** Every participation, the newest first. */
    public const BY_DATE = 'date';

    public const BY_ATHLETE = 'athlete';

    public const BY_SPORT = 'sport';

    public const BY_TOURNAMENT = 'tournament';

    public const WITH_MEDAL = 'WITH_MEDAL';

    public const WITHOUT_MEDAL = 'WITHOUT_MEDAL';

    public const STATUSES = [self::WITH_MEDAL, self::WITHOUT_MEDAL];

    /** What the participations of one row have in common. */
    private const GROUP_IDS = [
        self::BY_ATHLETE => 'member_id',
        self::BY_SPORT => 'sport_id',
        self::BY_TOURNAMENT => 'tournament_id',
    ];

    private const MEDAL_COUNTS = [...MedalsByMemberReport::MEDAL_TYPES, 'medals'];

    public function __construct(private readonly Participations $participations) {}

    /** @return array<string, list<mixed>> The filters of this report, besides session, sport, tier, team and tournament. */
    public static function filterRules(): array
    {
        return [
            ...AchievementHistoryReport::filterRules(),
            'group_by' => ['nullable', 'string', Rule::in([self::BY_DATE, ...array_keys(self::GROUP_IDS)])],
            'status' => ['nullable', 'string', Rule::in(self::STATUSES)],
            'from_date' => ['nullable', 'date'],
            'to_date' => ['nullable', 'date'],
        ];
    }

    /**
     * One row per participation, or one per group and a total.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $groupBy = $filters['group_by'] ?? self::BY_DATE;
        $entries = $this->entries($orgId, $filters);

        if ($groupBy === self::BY_DATE) {
            return $entries->map($this->participations->row(...));
        }

        if ($entries->isEmpty()) {
            return collect();
        }

        $rows = $entries
            ->groupBy(self::GROUP_IDS[$groupBy])
            ->map($this->groupRow(...))
            // The tournaments keep their order, the newest first.
            ->when($groupBy !== self::BY_TOURNAMENT, fn (Collection $rows): Collection => $rows->sortBy([
                ['participations', 'desc'],
                ['medals', 'desc'],
                [$groupBy === self::BY_SPORT ? 'tournament.sport_name' : 'member.full_name', 'asc'],
            ]))
            ->values();

        return $rows->push($this->totalRow($entries, $groupBy));
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        $athletes = new ReportColumn('athletes', __('Athletes'));
        $tournaments = new ReportColumn('tournaments', __('Tournaments'));

        $groupColumns = match ($filters['group_by'] ?? self::BY_DATE) {
            self::BY_ATHLETE => [...$this->participations->athleteColumns(), $tournaments],
            self::BY_SPORT => [new ReportColumn('sport', __('Sport'), 'tournament.sport_name', required: true), $tournaments, $athletes],
            self::BY_TOURNAMENT => [...$this->participations->tournamentColumns(isRequired: true), $athletes],
            default => null,
        };

        if ($groupColumns === null) {
            return $this->participations->columns();
        }

        return [
            ...$groupColumns,
            new ReportColumn('participations', __('Participations')),
            ...ReportColumn::medals(),
            new ReportColumn('medals', __('Medals')),
            new ReportColumn('without_medal', __('WITHOUT_MEDAL')),
        ];
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Collection<int, stdClass>
     */
    private function entries(int $orgId, array $filters): Collection
    {
        $status = $filters['status'] ?? null;

        $query = $this->participations
            ->query($orgId, [
                ...$filters,
                'date_from' => $filters['from_date'] ?? null,
                'date_to' => $filters['to_date'] ?? null,
            ])
            ->when($status === self::WITH_MEDAL, fn (Builder $query): Builder => $query->whereNotNull('a.id'))
            ->when($status === self::WITHOUT_MEDAL, fn (Builder $query): Builder => $query->whereNull('a.id'));

        return Participations::newestFirst($query)
            ->orderBy('t.id')
            ->orderBy('s.name')
            ->orderBy('e.name')
            ->orderBy('e.id')
            ->orderBy('m.full_name')
            ->orderBy('p.id')
            ->get();
    }

    /**
     * @param  Collection<int, stdClass>  $entries  Those of one group.
     * @return array<string, mixed>
     */
    private function groupRow(Collection $entries): array
    {
        $details = $this->participations->row($entries->firstOrFail());

        return [
            ...Arr::only($details, ['member', 'tournament', 'session']),
            ...$this->count($entries),
        ];
    }

    /**
     * By athlete the medals have no total: each player of a team has the medal
     * in the own row, so the total would not be the sum of the rows.
     *
     * @param  Collection<int, stdClass>  $entries
     * @return array<string, mixed>
     */
    private function totalRow(Collection $entries, string $groupBy): array
    {
        $name = __('Total');
        $counts = $this->count($entries);

        return [
            'is_total' => true,
            'member' => ['full_name' => $name],
            'tournament' => ['name' => $name, 'sport_name' => $name],
            ...($groupBy === self::BY_ATHLETE ? Arr::except($counts, self::MEDAL_COUNTS) : $counts),
        ];
    }

    /**
     * A team medal counts once, as in the Medal Tally, but each player has a participation.
     *
     * @param  Collection<int, stdClass>  $entries
     * @return array<string, int>
     */
    private function count(Collection $entries): array
    {
        $medals = $entries
            ->whereNotNull('medal_type')
            ->unique(Participations::medalKey(...))
            ->countBy('medal_type');

        $counts = [
            'athletes' => $entries->unique('member_id')->count(),
            'tournaments' => $entries->unique('tournament_id')->count(),
            'participations' => $entries->unique('participation_id')->count(),
            'medals' => $medals->sum(),
            'without_medal' => $entries->whereNull('medal_type')->count(),
        ];

        foreach (MedalsByMemberReport::MEDAL_TYPES as $medalType) {
            $counts[$medalType] = $medals->get($medalType, 0);
        }

        return $counts;
    }
}
