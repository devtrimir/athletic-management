<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Services\Teams\TeamSessionClosureService;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

/** The players of the teams (table aliases `tm` and `m`). */
class TeamPlayers
{
    /** Those who are in a team now. */
    public static function current(): Builder
    {
        return DB::table('team_members as tm')
            ->join('members as m', 'm.id', '=', 'tm.member_id')
            ->whereNull('tm.left_on')
            ->whereNull('m.deleted_at');
    }

    /**
     * The players of every session of a team. When a session is closed, the app
     * ends the memberships, but the roster of that session keeps its players.
     * Who was taken out of the team before that is not in it.
     */
    public static function ofAllSessions(): Builder
    {
        $endedByClosing = DB::table('team_member_movements as mv')
            ->select('mv.team_member_id')
            ->where('mv.action', 'REMOVED')
            ->whereIn('mv.source', TeamSessionClosureService::SOURCES)
            ->whereNotNull('mv.team_member_id');

        return DB::table('team_members as tm')
            ->join('members as m', 'm.id', '=', 'tm.member_id')
            ->whereNull('m.deleted_at')
            ->where(fn (Builder $query): Builder => $query
                ->whereNull('tm.left_on')
                ->orWhereIn('tm.id', $endedByClosing));
    }

    /** Adds the team (table alias `t`) and leaves out closed teams. */
    public static function ofActiveTeams(): Builder
    {
        return self::current()
            ->join('teams as t', 't.id', '=', 'tm.team_id')
            ->whereNull('t.deleted_at')
            ->where('t.is_active', true);
    }
}
