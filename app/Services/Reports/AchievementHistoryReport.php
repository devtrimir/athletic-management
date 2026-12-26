<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Reports\MedalsFilters;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AchievementHistoryReport
{
    /**
     * Return all achievements for the organisation, optionally filtered.
     *
     * Join path: achievements → participations → members + events → tournaments
     * LEFT JOIN tournament_tiers (tournaments.tier_id may be null)
     * LEFT JOIN sports (events.sport_id)
     * LEFT JOIN sport_sessions (tournaments.session_id)
     *
     * @param  array<string, mixed>  $filters  Keys of MedalsFilters, as lists or as the older single keys.
     * @return Collection<int, array{
     *     member: array{id: int, member_code: string, pno: string|null, full_name: string, rank: string|null, photo_path: string|null},
     *     tournament: array{id: int, name: string, date_from: string|null, tier_label_hi: string|null, sport_name: string|null},
     *     event: array{id: int, name: string, discipline: string|null},
     *     session: array{name: string},
     *     medal_type: string,
     *     position: int|null,
     * }>
     */
    public function run(int $orgId, array $filters): Collection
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

        $rows = DB::table('achievements as a')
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
                'tt.label_hi as tier_label_hi',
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
            ->get();

        return $rows->map(fn (object $row): array => [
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
                'tier_label_hi' => $row->tier_label_hi,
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
        ]);
    }
}
