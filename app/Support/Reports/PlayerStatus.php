<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Services\Reports\JoiningExitReport;
use Illuminate\Database\Query\Builder;
use Illuminate\Validation\Rule;

/**
 * Tells active athletes from inactive ones, with the same rule as the tabs of
 * the list of athletes (`Member::scopeRosterActive()`): an active athlete has the
 * status ACTIVE and plays in an active team.
 */
class PlayerStatus
{
    public const ACTIVE = 'ACTIVE';

    public const INACTIVE = 'INACTIVE';

    public const STATUSES = [self::ACTIVE, self::INACTIVE];

    /** @return list<mixed> */
    public static function rule(): array
    {
        return ['nullable', 'string', Rule::in(self::STATUSES)];
    }

    /**
     * Adds the status as `player_status`, and keeps the athletes with the given one.
     *
     * @param  string|null  $status  Null keeps the active and the inactive athletes.
     * @param  string  $people  Table alias of the athletes.
     */
    public static function apply(Builder $query, ?string $status, string $people = 'm'): Builder
    {
        $teamPlayers = TeamPlayers::ofActiveTeams()->select('tm.member_id')->distinct();
        $isActive = "{$people}.current_status = 'ACTIVE' AND active_player.member_id IS NOT NULL";

        return $query
            ->leftJoinSub($teamPlayers, 'active_player', 'active_player.member_id', '=', "{$people}.id")
            ->selectRaw("CASE WHEN {$isActive} THEN 'ACTIVE' ELSE 'INACTIVE' END as player_status")
            ->when($status === self::ACTIVE, fn (Builder $query): Builder => $query->whereRaw("({$isActive})"))
            ->when($status === self::INACTIVE, fn (Builder $query): Builder => $query->whereRaw("NOT ({$isActive})"));
    }

    /** Leaves out those who resigned, retired and so on. They are in the Joining and Exit Log. */
    public static function withoutLeavers(Builder $query, string $people = 'm'): Builder
    {
        return $query->whereNotIn("{$people}.current_status", JoiningExitReport::EXIT_STATUSES);
    }

    public static function column(): ReportColumn
    {
        return new ReportColumn('player_status', __('Status'), format: ReportColumn::codeName(...));
    }
}
