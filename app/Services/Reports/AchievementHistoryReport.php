<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Models\Tournament;
use App\Support\RankLabels;
use App\Support\Reports\Participations;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use Illuminate\Database\Query\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;

/** Achievement History: every medal, by date or as the record of each athlete. */
class AchievementHistoryReport implements Report
{
    public const BY_DATE = 'date';

    public const BY_ATHLETE = 'athlete';

    public function __construct(
        private readonly Participations $participations,
        private readonly RankLabels $ranks,
    ) {}

    /** @return array<string, list<mixed>> The filters of this report, besides session, sport, tier, team and tournament. */
    public static function filterRules(): array
    {
        return [
            'group_by' => ['nullable', 'string', Rule::in([self::BY_DATE, self::BY_ATHLETE])],
            'posting' => ['nullable', 'string', Posting::RULE],
            'member_name' => ['nullable', 'string', 'max:100'],
            'pno' => ['nullable', 'string', 'max:20'],
            'event_name' => ['nullable', 'string', 'max:100'],
        ];
    }

    /** @return list<array{value: string, label: string}> The tournaments to filter by, the newest first. */
    public static function tournamentOptions(int $orgId): array
    {
        return Tournament::query()
            ->where('organization_id', $orgId)
            ->orderByDesc('date_from')
            ->get(['id', 'name'])
            ->map(fn (Tournament $tournament): array => ['value' => (string) $tournament->id, 'label' => $tournament->name])
            ->all();
    }

    /**
     * Return all achievements for the organisation, optionally filtered. Grouped
     * by athlete, the medals of each one have the athlete as heading.
     *
     * @param  array<string, mixed>  $filters  Keys of MedalsFilters, as lists or as the older single keys.
     * @return Collection<int, non-empty-array<string, mixed>> Rows of Participations, with the athlete as `section`.
     */
    public function run(int $orgId, array $filters): Collection
    {
        $isByAthlete = ($filters['group_by'] ?? null) === self::BY_ATHLETE;

        return $this->query($orgId, $filters)
            ->get()
            ->map($this->participations->row(...))
            ->map(fn (array $row): array => [...$row, 'section' => $isByAthlete ? $this->athleteHeading($row) : null]);
    }

    /**
     * One page of the same rows, because a list of all achievements only gets longer.
     *
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, array<string, mixed>>
     */
    public function paginate(int $orgId, array $filters, int $perPage): LengthAwarePaginator
    {
        return $this->query($orgId, $filters)->paginate($perPage)->through($this->participations->row(...));
    }

    /** @param  array<string, mixed>  $filters */
    private function query(int $orgId, array $filters): Builder
    {
        $query = $this->participations->query($orgId, $filters)
            ->whereNotNull('a.id')
            ->when(
                ($filters['group_by'] ?? null) === self::BY_ATHLETE,
                fn (Builder $query): Builder => $query->orderBy('m.full_name')->orderBy('m.id'),
            );

        return Participations::newestFirst($query)
            ->orderBy('m.full_name')
            // Without a fixed order for equal rows, a row could appear on two pages.
            ->orderBy('a.id');
    }

    /**
     * The heading of the athlete's medals. The member code stands in for a
     * missing PNO, so two athletes of the same name keep their own heading.
     *
     * @param  array{member: array<string, mixed>}  $row
     */
    private function athleteHeading(array $row): string
    {
        $member = $row['member'];

        return implode('  ·  ', array_filter([
            $member['full_name'],
            $member['pno'] ?: $member['member_code'],
            $this->ranks->label($member['rank']),
            $member['posting'],
        ]));
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        return $this->participations->columns(
            isAthleteInHeading: ($filters['group_by'] ?? null) === self::BY_ATHLETE,
        );
    }
}
