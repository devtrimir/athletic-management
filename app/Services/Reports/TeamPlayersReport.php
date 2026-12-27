<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\RankLabels;
use App\Support\Reports\PersonFilters;
use App\Support\Reports\PlayerStatus;
use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use App\Support\Reports\TeamPlayers;
use App\Support\Reports\TeamStaff;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use stdClass;

/**
 * The Team Roster: one row per player, with a heading per team. Teams without
 * players are in the Missing Details report.
 */
class TeamPlayersReport implements Report
{
    private const ROLE_ORDER = ['CAPTAIN' => 0, 'PLAYER' => 1, 'RESERVE' => 2];

    public function __construct(private readonly RankLabels $ranks) {}

    /**
     * @param  array{session_id?: int|null, sport_id?: int|null, team_id?: int|null, posting?: string|null, member_name?: string|null, player_status?: string|null}  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $players = $this->players($orgId, $filters);
        $coaches = $this->coaches($players->pluck('team_id')->unique()->all());

        return $players->map(fn (stdClass $player): array => $this->row($player, $coaches[$this->rosterKey($player)] ?? null));
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        $team = __('Team');

        return [
            new ReportColumn('name', __('Name'), required: true, type: ReportColumn::PROFILE, memberIdPath: 'id'),
            new ReportColumn('pno', __('PNO')),
            new ReportColumn('rank', __('Rank'), format: $this->ranks->label(...)),
            PlayerStatus::column(),
            new ReportColumn('role', __('Role'), format: ReportColumn::codeName(...)),
            new ReportColumn('posting', __('Posting')),
            new ReportColumn('mobile', __('Mobile'), permission: 'members.view'),
            new ReportColumn('joined_on', __('Joined on'), hiddenByDefault: true, format: ReportColumn::dateText(...)),
            // These are in the heading of the team already, but help to sort an Excel file.
            new ReportColumn('team', $team, group: $team, hiddenByDefault: true),
            new ReportColumn('sport', __('Sport'), group: $team, hiddenByDefault: true),
            new ReportColumn('session', __('Session'), group: $team, hiddenByDefault: true),
            new ReportColumn('coach', __('Coach'), group: $team, hiddenByDefault: true),
            new ReportColumn('in_charge', __('In-charge'), group: $team, hiddenByDefault: true),
        ];
    }

    /** @return list<array{value: string, label: string}> The teams to filter by, newest session first. */
    public static function teamOptions(int $orgId): array
    {
        return DB::table('teams as t')
            ->join('sport_sessions as ss', 'ss.id', '=', 't.session_id')
            ->where('t.organization_id', $orgId)
            ->whereNull('t.deleted_at')
            ->orderByDesc('ss.start_year')
            ->orderBy('t.name')
            ->get(['t.id', 't.name', 'ss.name as session'])
            ->map(fn (stdClass $team): array => ['value' => (string) $team->id, 'label' => "{$team->name} · {$team->session}"])
            ->all();
    }

    /**
     * @param  array{session_id?: int|null, sport_id?: int|null, team_id?: int|null, posting?: string|null, member_name?: string|null, player_status?: string|null}  $filters
     * @return Collection<int, stdClass>
     */
    private function players(int $orgId, array $filters): Collection
    {
        $query = TeamPlayers::ofAllSessions()
            ->join('teams as t', 't.id', '=', 'tm.team_id')
            ->join('sports as s', 's.id', '=', 't.sport_id')
            ->join('sport_sessions as ss', 'ss.id', '=', 'tm.session_id')
            ->leftJoin('units as u', 'u.id', '=', 'm.current_unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'm.posting_district_id')
            ->select([
                'm.id', 'm.full_name as name', 'm.pno', 'm.rank', 'm.mobile', 'tm.role', 'tm.joined_on',
                't.id as team_id', 'tm.session_id', 't.name as team', 's.name as sport', 'ss.name as session', 'ss.start_year',
            ])
            ->selectRaw('COALESCE(u.name, d.name) as posting')
            ->where('t.organization_id', $orgId)
            ->whereNull('t.deleted_at')
            ->when($filters['session_id'] ?? null, fn ($query, int $id) => $query->where('tm.session_id', $id))
            ->when($filters['sport_id'] ?? null, fn ($query, int $id) => $query->where('t.sport_id', $id))
            ->when($filters['team_id'] ?? null, fn ($query, int $id) => $query->where('t.id', $id))
            ->when($filters['member_name'] ?? null, fn ($query, string $text) => PersonFilters::search($query, $text, 'm'));

        TeamStaff::addInCharge($query, 't');
        PlayerStatus::apply($query, $filters['player_status'] ?? null);

        return Posting::apply($query, $filters['posting'] ?? null)
            ->get()
            ->sort($this->comparePlayers(...))
            ->values();
    }

    /**
     * By team, then the captain first and the reserves last, then by name. Sorted
     * here, because the order of Hindi names differs between databases.
     */
    private function comparePlayers(stdClass $a, stdClass $b): int
    {
        return $b->start_year <=> $a->start_year
            ?: strcmp($a->team, $b->team)
            ?: $a->team_id <=> $b->team_id
            ?: $b->session_id <=> $a->session_id
            ?: self::ROLE_ORDER[$a->role] <=> self::ROLE_ORDER[$b->role]
            ?: strcmp($a->name, $b->name);
    }

    /**
     * @param  array<int, int>  $teamIds
     * @return array<string, string> The names of the coaches by team and session, the head coach first.
     */
    private function coaches(array $teamIds): array
    {
        return TeamStaff::coaches()
            ->whereIn('ca.team_id', $teamIds)
            ->orderByRaw("CASE ca.role WHEN 'HEAD' THEN 0 ELSE 1 END")
            ->orderBy('c.full_name')
            ->get(['ca.team_id', 'ca.session_id', 'c.full_name'])
            ->groupBy($this->rosterKey(...))
            ->map(fn (Collection $coaches): string => $coaches->pluck('full_name')->unique()->implode(', '))
            ->all();
    }

    /** A team has a roster for each session it plays in. */
    private function rosterKey(stdClass $record): string
    {
        return "{$record->team_id}:{$record->session_id}";
    }

    /** @return array<string, mixed> The player, with the heading of the team as `section`. */
    private function row(stdClass $player, ?string $coach): array
    {
        $heading = [
            $player->team,
            $player->sport,
            $player->session,
            __('Coach').': '.($coach ?: '-'),
            __('In-charge').': '.($player->in_charge ?: '-'),
        ];

        return [...(array) $player, 'coach' => $coach, 'section' => implode('  ·  ', $heading)];
    }
}
