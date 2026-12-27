<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Reports\Posting;
use App\Support\Reports\ReportColumn;
use App\Support\Reports\TeamPlayers;
use App\Support\Reports\TeamSessions;
use App\Support\Reports\TeamStaff;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use stdClass;

/** Team Staffing: the coaches, the in-charge and the number of players of each active team. */
class TeamStaffingReport implements Report
{
    public const WITHOUT_COACH = 'WITHOUT_COACH';

    public const WITHOUT_IN_CHARGE = 'WITHOUT_IN_CHARGE';

    public const STATUSES = [self::WITHOUT_COACH, self::WITHOUT_IN_CHARGE];

    /** @return array<string, list<mixed>> The filters of this report, besides session and sport. */
    public static function filterRules(): array
    {
        return [
            'posting' => ['nullable', 'string', Posting::RULE],
            'status' => ['nullable', 'string', Rule::in(self::STATUSES)],
        ];
    }

    /**
     * One row per team and active session, and a total of the players.
     *
     * @param  array{session_id?: int|null, sport_id?: int|null, posting?: string|null, status?: string|null}  $filters
     * @return Collection<int, array<string, mixed>>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $teams = $this->teams($orgId, $filters);
        $coaches = $this->coaches($teams->pluck('team_id')->all());
        $rows = $teams
            ->map(fn (stdClass $team): array => $this->row($team, $coaches->get(TeamSessions::key($team), collect())))
            ->filter(fn (array $row): bool => $this->hasStatus($row, $filters['status'] ?? null))
            ->values();

        if ($rows->isEmpty()) {
            return $rows;
        }

        return $rows->push([
            'is_total' => true,
            'name' => __('Total'),
            'women' => $rows->sum('women'),
            'men' => $rows->sum('men'),
            'players' => $rows->sum('players'),
        ]);
    }

    /** @return list<ReportColumn> */
    public function columns(array $filters): array
    {
        return [
            new ReportColumn('name', __('Team'), required: true),
            new ReportColumn('sport', __('Sport')),
            new ReportColumn('session', __('Session')),
            new ReportColumn('posting', __('Posting')),
            new ReportColumn('head_coach', __('Head Coach')),
            new ReportColumn('assistant_coach', __('Assistant Coach')),
            new ReportColumn('coach_mobile', __('Mobile').' – '.__('Coach'), hiddenByDefault: true, permission: 'coaches.view'),
            new ReportColumn('in_charge', __('In-charge')),
            new ReportColumn('in_charge_mobile', __('Mobile').' – '.__('In-charge'), hiddenByDefault: true, permission: 'incharges.view'),
            new ReportColumn('women', __('Women')),
            new ReportColumn('men', __('Men')),
            new ReportColumn('players', __('Players')),
        ];
    }

    /**
     * The newest session first, then by sport and team. Sorted here, because
     * the order of Hindi names differs between databases.
     *
     * @param  array<string, mixed>  $filters
     * @return Collection<int, stdClass>
     */
    private function teams(int $orgId, array $filters): Collection
    {
        $players = TeamPlayers::current()
            ->select(['tm.team_id', 'tm.session_id'])
            ->selectRaw("SUM(CASE WHEN m.gender = 'F' THEN 1 ELSE 0 END) as women")
            ->selectRaw("SUM(CASE WHEN m.gender = 'M' THEN 1 ELSE 0 END) as men")
            ->selectRaw('COUNT(*) as players')
            ->groupBy('tm.team_id', 'tm.session_id');

        $query = DB::table('teams as t')
            ->join('sports as s', 's.id', '=', 't.sport_id')
            ->joinSub(TeamSessions::active(), 'ts', 'ts.team_id', '=', 't.id')
            ->join('sport_sessions as ss', 'ss.id', '=', 'ts.session_id')
            ->leftJoin('units as u', 'u.id', '=', 't.unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 't.district_id')
            ->leftJoinSub($players, 'p', fn ($join) => $join
                ->on('p.team_id', '=', 'ts.team_id')
                ->on('p.session_id', '=', 'ts.session_id'))
            ->select([
                't.id as team_id', 'ts.session_id', 't.name', 's.name as sport', 'ss.name as session', 'ss.start_year',
                'u.name as unit', 'd.name as district', 'p.women', 'p.men', 'p.players',
            ])
            ->where('t.organization_id', $orgId)
            ->whereNull('t.deleted_at')
            ->where('t.is_active', true)
            ->when($filters['session_id'] ?? null, fn (Builder $query, int $id): Builder => $query->where('ts.session_id', $id))
            ->when($filters['sport_id'] ?? null, fn (Builder $query, int $id): Builder => $query->where('t.sport_id', $id));

        TeamStaff::addInCharge($query, 't')->addSelect('ia.mobile as in_charge_mobile');

        return Posting::apply($query, $filters['posting'] ?? null, 't.unit_id', 't.district_id')
            ->get()
            ->sort(fn (stdClass $a, stdClass $b): int => $b->start_year <=> $a->start_year
                ?: strcmp($a->sport, $b->sport)
                ?: strcmp($a->name, $b->name))
            ->values();
    }

    /**
     * @param  array<int, int>  $teamIds
     * @return Collection<string, Collection<int, stdClass>> The current coaches by team and session.
     */
    private function coaches(array $teamIds): Collection
    {
        return TeamStaff::coaches()
            ->whereIn('ca.team_id', $teamIds)
            ->orderByRaw("CASE ca.role WHEN 'HEAD' THEN 0 ELSE 1 END")
            ->orderBy('c.full_name')
            ->get(['ca.team_id', 'ca.session_id', 'ca.role', 'c.full_name', 'c.mobile'])
            ->groupBy(TeamSessions::key(...));
    }

    /**
     * @param  Collection<int, stdClass>  $coaches
     * @return array<string, mixed>
     */
    private function row(stdClass $team, Collection $coaches): array
    {
        return [
            ...(array) $team,
            // A team of a unit also names the district the unit is in.
            'posting' => [$team->unit, $team->district],
            'head_coach' => $coaches->where('role', 'HEAD')->pluck('full_name')->all(),
            'assistant_coach' => $coaches->where('role', 'ASSISTANT')->pluck('full_name')->all(),
            'coach_mobile' => $coaches->pluck('mobile')->all(),
            'women' => (int) $team->women,
            'men' => (int) $team->men,
            'players' => (int) $team->players,
        ];
    }

    /** @param  array<string, mixed>  $row */
    private function hasStatus(array $row, ?string $status): bool
    {
        return match ($status) {
            self::WITHOUT_COACH => $row['head_coach'] === [] && $row['assistant_coach'] === [],
            self::WITHOUT_IN_CHARGE => blank($row['in_charge']),
            default => true,
        };
    }
}
