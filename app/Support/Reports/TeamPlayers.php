<?php

declare(strict_types=1);

namespace App\Support\Reports;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

/** The players who are in a team now (table aliases `tm` and `m`). */
class TeamPlayers
{
    public static function current(): Builder
    {
        return DB::table('team_members as tm')
            ->join('members as m', 'm.id', '=', 'tm.member_id')
            ->whereNull('tm.left_on')
            ->whereNull('m.deleted_at');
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
