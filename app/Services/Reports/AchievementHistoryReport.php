<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Models\Tournament;
use App\Support\RankLabels;
use App\Support\Reports\MedalsFilters;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use Illuminate\Database\Query\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/** Achievement History: every medal, by date or as the record of each athlete. */
class AchievementHistoryReport implements Report
{
    public const BY_DATE = 'date';

    public const BY_ATHLETE = 'athlete';

    public function __construct(private readonly RankLabels $ranks) {}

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
     * @return Collection<int, array{
     *     member: array{id: int, member_code: string, pno: string|null, full_name: string, rank: string|null, photo_path: string|null, posting: string|null},
     *     tournament: array{id: int, name: string, date_from: string|null, tier_label: string|null, sport_name: string|null},
     *     event: array{id: int, name: string, discipline: string|null},
     *     session: array{name: string},
     *     medal_type: string,
     *     position: int|null,
     *     team: string|null,
     *     remarks: string|null,
     *     section: string|null,
     * }>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $isByAthlete = ($filters['group_by'] ?? null) === self::BY_ATHLETE;

        return $this->query($orgId, $filters)
            ->get()
            ->map($this->mapRow(...))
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
        return $this->query($orgId, $filters)->paginate($perPage)->through($this->mapRow(...));
    }

    /**
     * Join path: achievements → participations → members + events → tournaments
     * LEFT JOIN tournament_tiers (tournaments.tier_id may be null)
     * LEFT JOIN sports (events.sport_id)
     * LEFT JOIN sport_sessions (tournaments.session_id)
     *
     * @param  array<string, mixed>  $filters
     */
    private function query(int $orgId, array $filters): Builder
    {
        $tierLabel = app()->getLocale() === 'en' ? 'label_en' : 'label_hi';

        $query = DB::table('achievements as a')
            ->join('participations as p', 'p.id', '=', 'a.participation_id')
            ->join('members as m', 'm.id', '=', 'p.member_id')
            ->leftJoin('units as u', 'u.id', '=', 'm.current_unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'm.posting_district_id')
            ->leftJoin('teams as team', 'team.id', '=', 'p.team_id')
            ->join('events as e', 'e.id', '=', 'p.event_id')
            ->join('tournaments as t', 't.id', '=', 'e.tournament_id')
            ->leftJoin('tournament_tiers as tt', 'tt.id', '=', 't.tier_id')
            ->leftJoin('sports as s', 's.id', '=', 'e.sport_id')
            ->leftJoin('sport_sessions as ss', 'ss.id', '=', 't.session_id')
            ->select([
                'm.id as member_id',
                'm.member_code',
                'm.pno',
                'm.full_name',
                'm.rank',
                'm.photo_path',
                't.id as tournament_id',
                't.name as tournament_name',
                't.date_from',
                "tt.{$tierLabel} as tier_label",
                's.name as sport_name',
                'e.id as event_id',
                'e.name as event_name',
                'e.discipline',
                'ss.name as session_name',
                'a.medal_type',
                'a.remarks',
                'team.name as team',
            ])
            ->selectRaw('COALESCE(a.position, p.position) as position')
            ->selectRaw('COALESCE(u.name, d.name) as posting')
            ->where('t.organization_id', $orgId)
            ->whereNull('t.deleted_at')
            ->whereNull('m.deleted_at')
            ->when(
                ($filters['group_by'] ?? null) === self::BY_ATHLETE,
                fn (Builder $query): Builder => $query->orderBy('m.full_name')->orderBy('m.id'),
            )
            // A tournament without a date comes last.
            ->orderByRaw('t.date_from IS NULL')
            ->orderByDesc('t.date_from')
            ->orderBy('m.full_name')
            // Without a fixed order for equal rows, a row could appear on two pages.
            ->orderBy('a.id');

        return MedalsFilters::apply($query, $filters);
    }

    /** @return array<string, mixed> */
    private function mapRow(object $row): array
    {
        return [
            'member' => [
                'id' => $row->member_id,
                'member_code' => $row->member_code,
                'pno' => $row->pno,
                'full_name' => $row->full_name,
                'rank' => $row->rank,
                'photo_path' => $row->photo_path,
                'posting' => $row->posting,
            ],
            'tournament' => [
                'id' => $row->tournament_id,
                'name' => $row->tournament_name,
                'date_from' => $row->date_from !== null ? substr((string) $row->date_from, 0, 10) : null,
                'tier_label' => $row->tier_label,
                'sport_name' => $row->sport_name,
            ],
            'event' => [
                'id' => $row->event_id,
                'name' => $row->event_name,
                'discipline' => $row->discipline,
            ],
            'session' => ['name' => $row->session_name ?? ''],
            'medal_type' => $row->medal_type,
            'position' => $row->position,
            'team' => $row->team,
            'remarks' => $row->remarks,
        ];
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
        $athlete = __('Athlete');
        $event = __('Event');
        $tournament = __('Tournament');
        // The heading names the athlete already, but these help to sort an Excel file.
        $isInHeading = ($filters['group_by'] ?? null) === self::BY_ATHLETE;

        return [
            new ReportColumn('photo', __('Photo'), 'member.photo_path', group: $athlete, hiddenByDefault: $isInHeading, type: ReportColumn::PHOTO),
            new ReportColumn('member', __('Name'), 'member.full_name', group: $athlete, required: true, type: ReportColumn::PROFILE),
            new ReportColumn('pno', __('PNO'), 'member.pno', group: $athlete, hiddenByDefault: $isInHeading),
            new ReportColumn('rank', __('Rank'), 'member.rank', group: $athlete, hiddenByDefault: $isInHeading, format: $this->ranks->label(...)),
            new ReportColumn('posting', __('Posting'), 'member.posting', group: $athlete, hiddenByDefault: $isInHeading),
            new ReportColumn('medal_type', __('Medal'), type: ReportColumn::MEDAL, format: ReportColumn::codeName(...)),
            new ReportColumn('position', __('Position')),
            new ReportColumn('sport', __('Sport'), 'tournament.sport_name', group: $event),
            new ReportColumn('event', $event, 'event.name', group: $event),
            new ReportColumn('discipline', __('Discipline'), 'event.discipline', group: $event, hiddenByDefault: true),
            new ReportColumn('team', __('Team'), group: $event),
            new ReportColumn('tournament', $tournament, 'tournament.name', group: $tournament),
            new ReportColumn('date', __('Date'), 'tournament.date_from', group: $tournament, format: ReportColumn::dateText(...)),
            new ReportColumn('tier', __('Tier'), 'tournament.tier_label', group: $tournament),
            new ReportColumn('session', __('Session'), 'session.name', group: $tournament),
            new ReportColumn('remarks', __('Remarks'), hiddenByDefault: true),
        ];
    }
}
