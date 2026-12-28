<?php

declare(strict_types=1);

namespace App\Support\Reports;

use Illuminate\Database\Query\Builder;

/** When and why people got the status they have now. */
class LastStatusChange
{
    /**
     * Adds the date as `effective_on` and the `reason`, from the last record of the present
     * status (table alias `h`). Both stay empty for a person without such a record.
     *
     * @param  string  $history  Table with the status history.
     * @param  string  $personKey  The column of that table with the id of the person.
     * @param  string  $people  Table alias of the people in the query.
     * @param  string  $statusColumn  The column with the status they have now.
     */
    public static function join(Builder $query, string $history, string $personKey, string $people, string $statusColumn): Builder
    {
        return $query
            ->leftJoin("{$history} as h", fn ($join) => $join->where('h.id', '=', fn (Builder $last): Builder => $last
                ->select('last.id')
                ->from("{$history} as last")
                ->whereColumn("last.{$personKey}", "{$people}.id")
                ->whereColumn('last.status', "{$people}.{$statusColumn}")
                ->orderByDesc('last.effective_on')
                ->orderByDesc('last.id')
                ->limit(1)))
            ->addSelect(['h.effective_on', 'h.reason']);
    }
}
