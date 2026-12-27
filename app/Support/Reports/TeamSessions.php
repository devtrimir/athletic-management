<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Models\TeamSessionStatus;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;
use stdClass;

/**
 * The sessions a team plays in now. `teams.session_id` is only the first one:
 * it stays the same when the team is carried forward to a new session.
 */
class TeamSessions
{
    /** One record per team and active session, with `team_id` and `session_id`. */
    public static function active(): Builder
    {
        // Without a status, a team plays in its first session, as on the list of teams.
        $withoutStatus = DB::table('teams as first')
            ->leftJoin('team_session_statuses as status', fn ($join) => $join
                ->on('status.team_id', '=', 'first.id')
                ->on('status.session_id', '=', 'first.session_id'))
            ->whereNull('status.id')
            ->select(['first.id as team_id', 'first.session_id']);

        return DB::table('team_session_statuses')
            ->where('status', TeamSessionStatus::STATUS_ACTIVE)
            ->select(['team_id', 'session_id'])
            ->union($withoutStatus);
    }

    /** To find what belongs to one team in one session, such as its coaches. */
    public static function key(stdClass $record): string
    {
        return "{$record->team_id}:{$record->session_id}";
    }
}
