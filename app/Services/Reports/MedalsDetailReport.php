<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Models\Achievement;
use App\Support\GenderLabel;
use App\Support\RankLabels;
use App\Support\Reports\MedalMemberScope;
use App\Support\Reports\MedalsFilters;
use App\Support\Reports\ReportColumn;
use App\Support\Reports\ReportTable;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/** Medal Details: one row per athlete and medal, with a heading per tier. */
class MedalsDetailReport implements Report
{
    public function __construct(private readonly RankLabels $ranks) {}

    /**
     * Return medal counts grouped by type for the same filter set.
     *
     * @param  array<string, mixed>  $filters
     * @return array{GOLD: int, SILVER: int, BRONZE: int, MERIT: int}
     */
    public function countByType(int $orgId, array $filters): array
    {
        $counts = ['GOLD' => 0, 'SILVER' => 0, 'BRONZE' => 0, 'MERIT' => 0];

        $query = DB::table('achievements as a')
            ->join('participations as p', 'p.id', '=', 'a.participation_id')
            ->leftJoin('members as m', 'm.id', '=', 'p.member_id')
            ->join('events as e', 'e.id', '=', 'p.event_id')
            ->join('tournaments as t', 't.id', '=', 'e.tournament_id')
            ->leftJoin('tournament_tiers as tt', 'tt.id', '=', 't.tier_id')
            ->select([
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
            ->where(fn ($query) => $query->whereNull('p.member_id')->orWhereNull('m.deleted_at'))
            ->whereNotNull('tt.code')
            ->where('tt.code', '<>', 'OTHER');

        $liveRows = MedalsFilters::apply($query, MedalMemberScope::withoutMemberScopedFilters($filters))->get();
        $lineupMembers = MedalMemberScope::lineupMembers($liveRows);

        foreach ($liveRows
            ->filter(fn (object $row): bool => MedalMemberScope::rowMatches($row, $lineupMembers, $filters))
            ->unique(fn (object $row): string => $row->event_type === 'team'
                ? 'team:'.$row->event_id.':'.$row->medal_type
                : 'achievement:'.$row->achievement_id) as $row) {
            if (isset($counts[$row->medal_type])) {
                $counts[$row->medal_type]++;
            }
        }

        return $counts;
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        return $this->withBenefits($this->medals($orgId, $filters));
    }

    /**
     * One page of the medals. Each row has its details for the dialog and, as
     * `cells`, the texts of the table.
     *
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, covariant array<string, mixed>>
     */
    public function paginate(int $orgId, array $filters, int $perPage): LengthAwarePaginator
    {
        $medals = $this->medals($orgId, $filters);
        $page = LengthAwarePaginator::resolveCurrentPage();
        $rows = $this->withBenefits($medals->forPage($page, $perPage)->values());
        $table = ReportTable::fromRows($this, $filters, $rows);

        return new LengthAwarePaginator(
            $rows->map(fn (array $row, int $index): array => [...$row, 'cells' => $table->rows[$index]['cells']]),
            $medals->count(),
            $perPage,
            $page,
            ['path' => LengthAwarePaginator::resolveCurrentPath()],
        );
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        $athlete = __('Athlete');
        $event = __('Event');
        $tournament = __('Tournament');

        return [
            new ReportColumn('medal', __('Medal'), 'medal_type', type: ReportColumn::MEDAL, sharedBy: 'medal', format: ReportColumn::codeName(...)),
            new ReportColumn('position', __('Position'), hiddenByDefault: true, sharedBy: 'entry'),
            new ReportColumn('member', $athlete, 'member.full_name', group: $athlete, required: true),
            new ReportColumn('pno', __('PNO'), 'member.pno', group: $athlete),
            new ReportColumn('rank', __('Rank'), 'member.rank', group: $athlete, format: $this->ranks->label(...)),
            new ReportColumn('posting', __('Posting'), 'member.posting', group: $athlete),
            new ReportColumn('member_code', __('Member Code'), 'member.member_code', group: $athlete, hiddenByDefault: true),
            new ReportColumn('gender', __('Gender'), 'member.gender', group: $athlete, hiddenByDefault: true, format: GenderLabel::for(...)),
            new ReportColumn('sport', __('Sport'), 'sport.name', group: $event, sharedBy: 'sport'),
            new ReportColumn('event', $event, 'event.label', group: $event, sharedBy: 'entry'),
            new ReportColumn('weight_category', __('Weight category'), 'event.weight_category', group: $event, sharedBy: 'entry'),
            new ReportColumn('discipline', __('Discipline'), 'event.discipline', group: $event, hiddenByDefault: true, sharedBy: 'entry'),
            new ReportColumn('gender_class', __('Gender class'), 'event.gender_class', group: $event, hiddenByDefault: true, sharedBy: 'entry', format: GenderLabel::forEvent(...)),
            new ReportColumn('tournament', $tournament, 'tournament.name', group: $tournament, sharedBy: 'tournament'),
            new ReportColumn('dates', __('Dates'), 'tournament.dates', group: $tournament, sharedBy: 'tournament'),
            new ReportColumn('venue', __('Venue'), 'tournament.venue', group: $tournament, hiddenByDefault: true, sharedBy: 'tournament'),
            // The tier is the heading of the rows already, but helps to sort an Excel file.
            new ReportColumn('tournament_tier', __('Tier'), 'section', group: $tournament, hiddenByDefault: true, sharedBy: 'tournament'),
            new ReportColumn('session', __('Session'), 'session_name', group: $tournament, sharedBy: 'session'),
            new ReportColumn('remarks', __('Remarks'), hiddenByDefault: true),
        ];
    }

    /**
     * Every medal that matches the filters, in the order of the report.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, covariant array<string, mixed>>
     */
    private function medals(int $orgId, array $filters): Collection
    {
        $query = DB::table('achievements as a')
            ->join('participations as p', 'p.id', '=', 'a.participation_id')
            ->leftJoin('members as m', 'm.id', '=', 'p.member_id')
            ->leftJoin('units as u', 'u.id', '=', 'm.current_unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'm.posting_district_id')
            ->leftJoin('teams as team', 'team.id', '=', 'p.team_id')
            ->join('events as e', 'e.id', '=', 'p.event_id')
            ->leftJoin('sports as s', 's.id', '=', 'e.sport_id')
            ->join('tournaments as t', 't.id', '=', 'e.tournament_id')
            ->leftJoin('tournament_tiers as tt', 'tt.id', '=', 't.tier_id')
            ->leftJoin('sport_sessions as ss', 'ss.id', '=', 't.session_id')
            ->select([
                'a.id as achievement_id',
                'a.medal_type',
                'a.position',
                'a.remarks',
                'p.team_id',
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
                'team.name as team_name',
                't.id as tournament_id',
                't.name as tournament_name',
                't.venue',
                't.date_from',
                't.date_to',
                'tt.code as tier_code',
                'tt.label_hi as tier_label_hi',
                'tt.label_en as tier_label_en',
                'tt.weight as tier_weight',
                'ss.name as session_name',
                'ss.start_year as session_start_year',
                's.id as sport_id',
                's.name as sport_name',
                'e.id as event_id',
                'e.name as event_name',
                'e.event_type',
                'e.discipline',
                'e.weight_category',
                'e.gender_class',
            ])
            ->selectRaw('COALESCE(u.name, d.name) as posting')
            ->where('t.organization_id', $orgId)
            ->whereNull('t.deleted_at')
            ->where(fn ($query) => $query->whereNull('p.member_id')->orWhereNull('m.deleted_at'));

        $locale = app()->getLocale();

        $rawRows = MedalsFilters::apply($query, MedalMemberScope::withoutMemberScopedFilters($filters))->get();
        $lineupMembers = MedalMemberScope::lineupMembers($rawRows);

        $liveRows = $rawRows
            ->flatMap(function (object $row) use ($locale, $lineupMembers): array {
                $members = $row->member_id !== null
                    ? [$row]
                    : $this->expandedLineupRows($row, $lineupMembers);

                return array_map(fn (object $memberRow): array => $this->mapRow($memberRow, $locale), $members);
            })
            ->filter(fn (array $row): bool => MedalMemberScope::memberMatchesFilters($row['member'], $filters));

        $rows = $liveRows
            ->sortBy([
                ['sort_tier_weight', 'desc'],
                ['sort_tier_label', 'asc'],
                ['sort_medal', 'asc'],
                ['sort_session_start_year', 'desc'],
                ['sort_date', 'desc'],
                ['sort_group', 'asc'],
                ['sort_name', 'asc'],
            ])
            ->values();

        return $this->withNumbers($rows)
            ->map(function (array $row): array {
                unset(
                    $row['sort_tier_weight'],
                    $row['sort_tier_label'],
                    $row['sort_medal'],
                    $row['sort_session_start_year'],
                    $row['sort_date'],
                    $row['sort_group'],
                    $row['sort_name'],
                );

                return $row;
            });
    }

    /**
     * Numbers the medals. The players of a team share one medal, so they have
     * the same number. Also adds the tier as heading, and what the rows must
     * have in common to share a cell in the print.
     *
     * @param  Collection<int, covariant array<string, mixed>>  $rows
     * @return Collection<int, covariant array<string, mixed>>
     */
    private function withNumbers(Collection $rows): Collection
    {
        $number = 0;
        $previousMedal = null;

        return $rows->map(function (array $row) use (&$number, &$previousMedal): array {
            if ($row['sort_group'] !== $previousMedal) {
                $number++;
                $previousMedal = $row['sort_group'];
            }

            $tier = $row['tournament']['tier_label'] ?? __('Other');
            $session = "{$tier}:{$row['session_name']}";
            $medal = "{$session}:{$row['medal_type']}";
            $tournament = "{$medal}:{$row['tournament']['id']}";

            return [
                ...$row,
                'number' => $number,
                'section' => $tier,
                'shared' => [
                    'entry' => $number,
                    // The medal of a team stands alone; equal medals of other athletes share a cell.
                    'medal' => $row['event']['event_type'] === 'team' ? $number : $medal,
                    'session' => $session,
                    'tournament' => $tournament,
                    'sport' => "{$tournament}:{$row['sport']['id']}",
                ],
            ];
        });
    }

    /**
     * @return array<string, mixed>
     */
    private function mapRow(object $row, string $locale): array
    {
        $tierLabel = $locale === 'en'
            ? ($row->tier_label_en ?? $row->tier_label_hi)
            : ($row->tier_label_hi ?? $row->tier_label_en);

        return [
            'id' => (int) $row->achievement_id,
            'sort_tier_weight' => (int) ($row->tier_weight ?? 0),
            'sort_tier_label' => $tierLabel ?? __('Other'),
            'sort_medal' => $this->medalSort($row->medal_type),
            'sort_session_start_year' => (int) ($row->session_start_year ?? 0),
            'sort_date' => $row->date_from !== null ? substr((string) $row->date_from, 0, 10) : '',
            'sort_group' => $row->event_type === 'team'
                ? sprintf('team:%s:%s:%s', $row->event_id, $row->medal_type, $row->position ?? '')
                : sprintf('individual:%s', $row->achievement_id),
            'sort_name' => $row->full_name,
            'medal_type' => $row->medal_type,
            'position' => $row->position,
            'remarks' => $row->remarks,
            'member' => [
                'id' => $row->member_id,
                'member_code' => $row->member_code,
                'pno' => $row->pno,
                'full_name' => $row->full_name,
                'rank' => $row->rank,
                'gender' => $row->gender,
                'player_category' => $row->player_category,
                'player_level' => $row->player_level,
                'current_status' => $row->current_status,
                'current_unit_id' => $row->current_unit_id,
                'posting_district_id' => $row->posting_district_id,
                'posting' => $row->posting,
                'team_name' => $row->team_name,
            ],
            'tournament' => [
                'id' => $row->tournament_id,
                'name' => $row->tournament_name,
                'venue' => $row->venue,
                'date_from' => $row->date_from !== null ? substr((string) $row->date_from, 0, 10) : null,
                'date_to' => $row->date_to !== null ? substr((string) $row->date_to, 0, 10) : null,
                'dates' => ReportColumn::dateRangeText($row->date_from, $row->date_to ?? $row->date_from),
                'tier_code' => $row->tier_code,
                'tier_label' => $tierLabel,
            ],
            'session_name' => $row->session_name,
            'sport' => [
                'id' => $row->sport_id,
                'name' => $row->sport_name,
            ],
            'event' => [
                'id' => $row->event_id,
                'name' => $row->event_name,
                'label' => $row->event_type === 'team' ? $row->event_name.' ('.__('Team').')' : $row->event_name,
                'event_type' => $row->event_type,
                'discipline' => $row->discipline,
                'weight_category' => $row->weight_category,
                'gender_class' => $row->gender_class,
            ],
        ];
    }

    /**
     * Adds the benefits of each medal. They are not joined to the medals, because
     * a medal with several benefits would then be listed once per benefit.
     *
     * @param  Collection<int, covariant array<string, mixed>>  $rows
     * @return Collection<int, non-empty-array<string, mixed>>
     */
    private function withBenefits(Collection $rows): Collection
    {
        $benefits = DB::table('achievement_benefits')
            ->where('benefitable_type', (new Achievement)->getMorphClass())
            ->whereIn('benefitable_id', $rows->pluck('id')->unique())
            ->orderBy('benefit_date')
            ->orderBy('id')
            ->get()
            ->groupBy('benefitable_id');

        return $rows->map(fn (array $row): array => [
            ...$row,
            'benefits' => $benefits->get($row['id'], collect())
                ->map($this->mapBenefit(...))
                ->all(),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function mapBenefit(object $benefit): array
    {
        return [
            'id' => $benefit->id,
            'benefit_type' => $benefit->benefit_type,
            'promoted_from_rank' => $benefit->promoted_from_rank,
            'promoted_to_rank' => $benefit->promoted_to_rank,
            'cash_amount' => $benefit->cash_amount,
            'benefit_date' => $benefit->benefit_date !== null ? substr((string) $benefit->benefit_date, 0, 10) : null,
            'order_reference' => $benefit->order_reference,
            'remarks' => $benefit->remarks,
        ];
    }

    private function expandedLineupRows(object $row, Collection $lineupMembers): array
    {
        return collect(MedalMemberScope::lineupMemberIds($row->lineup_member_ids))
            ->map(fn (int $memberId): ?object => $lineupMembers->get($memberId))
            ->filter()
            ->map(function (object $member) use ($row): object {
                $copy = clone $row;
                $copy->member_id = $member->id;
                $copy->member_code = $member->member_code;
                $copy->pno = $member->pno;
                $copy->full_name = $member->full_name;
                $copy->rank = $member->rank;
                $copy->gender = $member->gender;
                $copy->player_category = $member->player_category;
                $copy->player_level = $member->player_level;
                $copy->current_status = $member->current_status;
                $copy->current_unit_id = $member->current_unit_id;
                $copy->posting_district_id = $member->posting_district_id;
                $copy->posting = $member->posting;

                return $copy;
            })
            ->values()
            ->all();
    }

    private function medalSort(?string $medalType): int
    {
        return match ($medalType) {
            'GOLD' => 0,
            'SILVER' => 1,
            'BRONZE' => 2,
            'MERIT' => 3,
            default => 4,
        };
    }
}
