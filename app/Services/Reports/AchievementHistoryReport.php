<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\RankLabels;
use App\Support\Reports\MedalsFilters;
use App\Support\Reports\ReportColumn;
use Illuminate\Database\Query\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AchievementHistoryReport implements Report
{
    public function __construct(private readonly RankLabels $ranks) {}

    /**
     * Return all achievements for the organisation, optionally filtered.
     *
     * @param  array<string, mixed>  $filters  Keys of MedalsFilters, as lists or as the older single keys.
     * @return Collection<int, array{
     *     member: array{id: int, member_code: string, pno: string|null, full_name: string, rank: string|null, photo_path: string|null},
     *     tournament: array{id: int, name: string, date_from: string|null, tier_label: string|null, sport_name: string|null},
     *     event: array{id: int, name: string, discipline: string|null},
     *     session: array{name: string},
     *     medal_type: string,
     *     position: int|null,
     * }>
     */
    public function run(int $orgId, array $filters): Collection
    {
        return $this->query($orgId, $filters)->get()->map($this->mapRow(...));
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
        $filters = MedalsFilters::withLegacyKeys($filters);
        $sessionIds = $filters['session_ids'] ?? [];
        $sportIds = $filters['sport_ids'] ?? [];
        $tierIds = $filters['tier_ids'] ?? [];
        $unitIds = $filters['unit_ids'] ?? [];
        $memberName = $filters['member_name'] ?? null;
        $pno = $filters['pno'] ?? null;
        $tournamentIds = $filters['tournament_ids'] ?? [];
        $eventName = $filters['event_name'] ?? null;
        $tierLabel = app()->getLocale() === 'en' ? 'label_en' : 'label_hi';

        return DB::table('achievements as a')
            ->join('participations as p', 'p.id', '=', 'a.participation_id')
            ->join('members as m', 'm.id', '=', 'p.member_id')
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
                'p.position',
            ])
            ->where('t.organization_id', $orgId)
            ->whereNull('t.deleted_at')
            ->whereNull('m.deleted_at')
            ->when($sessionIds, fn ($q) => $q->whereIn('t.session_id', $sessionIds))
            ->when($sportIds, fn ($q) => $q->whereIn('e.sport_id', $sportIds))
            ->when($tierIds, fn ($q) => $q->whereIn('t.tier_id', $tierIds))
            ->when($unitIds, fn ($q) => $q->whereIn('m.current_unit_id', $unitIds))
            ->when($memberName, fn ($q) => $q->where('m.full_name', 'like', "%{$memberName}%"))
            ->when($pno, fn ($q) => $q->where('m.pno', 'like', "%{$pno}%"))
            ->when($tournamentIds, fn ($q) => $q->whereIn('t.id', $tournamentIds))
            ->when($eventName, fn ($q) => $q->where('e.name', 'like', "%{$eventName}%"))
            ->orderByDesc('t.date_from')
            ->orderBy('m.full_name')
            // Without a fixed order for equal rows, a row could appear on two pages.
            ->orderBy('a.id');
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
        ];
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        return [
            new ReportColumn('pno', __('PNO'), 'member.pno'),
            new ReportColumn('member', __('Name'), 'member.full_name', required: true, type: ReportColumn::PROFILE),
            new ReportColumn('rank', __('Rank'), 'member.rank', format: $this->ranks->label(...)),
            new ReportColumn('tournament', __('Tournament'), 'tournament.name'),
            new ReportColumn('date', __('Date'), 'tournament.date_from', format: ReportColumn::dateText(...)),
            new ReportColumn('tier', __('Tier'), 'tournament.tier_label'),
            new ReportColumn('sport', __('Sport'), 'tournament.sport_name'),
            new ReportColumn('event', __('Event'), 'event.name'),
            new ReportColumn('session', __('Session'), 'session.name'),
            new ReportColumn('medal_type', __('Medal'), format: ReportColumn::codeName(...)),
            new ReportColumn('position', __('Position')),
        ];
    }
}
