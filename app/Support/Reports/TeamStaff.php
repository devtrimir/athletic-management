<?php

declare(strict_types=1);

namespace App\Support\Reports;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

/** The coaches and the in-charge a team has now. */
class TeamStaff
{
    /** The current coaches of all teams (table aliases `ca` and `c`). */
    public static function coaches(): Builder
    {
        return DB::table('coach_assignments as ca')
            ->join('coaches as c', 'c.id', '=', 'ca.coach_id')
            ->where('ca.is_current', true)
            ->whereNull('c.deleted_at');
    }

    /**
     * Adds the name of the in-charge as `in_charge`. Older teams have only a
     * typed name, without an assignment (table alias `ia`).
     *
     * @param  string  $teams  Table alias of the teams in the query.
     */
    public static function addInCharge(Builder $query, string $teams): Builder
    {
        return $query
            ->leftJoin('team_incharge_assignments as ia', fn ($join) => $join
                ->on('ia.team_id', '=', "{$teams}.id")
                ->where('ia.is_current', true)
                ->whereNull('ia.deleted_at'))
            ->selectRaw("COALESCE(ia.full_name, {$teams}.in_charge) as in_charge");
    }
}
