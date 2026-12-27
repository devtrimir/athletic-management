<?php

declare(strict_types=1);

namespace App\Support\Reports;

use Illuminate\Contracts\Database\Query\Builder as QueryOrModelBuilder;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/** What external coaches send about their athletes: the attendance or the performance updates. */
class ExternalCoachingRecords
{
    /** The records of an organisation that count (alias `a`): not those that were deleted or rejected. */
    public static function counted(string $table, int $orgId): Builder
    {
        return DB::table("{$table} as a")
            ->where('a.organization_id', $orgId)
            ->whereNull('a.deleted_at')
            ->where('a.review_status', '<>', 'rejected');
    }

    /**
     * Only the records of one training and one year, where chosen.
     *
     * @param  array{training: int|null, year: int|null}  $filters
     */
    public static function limit(QueryOrModelBuilder $records, string $dateColumn, array $filters): void
    {
        if ($filters['training'] !== null) {
            $records->where('external_coaching_assignment_id', $filters['training']);
        }

        if ($filters['year'] !== null) {
            $records->whereYear($dateColumn, $filters['year']);
        }
    }

    /**
     * The records that count, with the athlete (`m`) and the coach (`ec`).
     * Those of a coach who was deleted later stay. The report adds the sport and its filter.
     *
     * @param  array<string, mixed>  $filters  Only `external_coach_id`, `posting`, `member_name`, `pno`, `from_date` and `to_date` are used.
     */
    public static function query(string $table, string $dateColumn, int $orgId, array $filters): Builder
    {
        // The sport is the one of the coaching, not one of the other sports of the athlete.
        $athletes = Athletes::query($orgId, Arr::except($filters, 'sport_id'));

        return self::counted($table, $orgId)
            ->joinSub($athletes, 'm', 'm.id', '=', 'a.member_id')
            ->join('external_coaches as ec', 'ec.id', '=', 'a.external_coach_id')
            ->when($filters['external_coach_id'] ?? null, fn (Builder $query, int $id): Builder => $query->where('a.external_coach_id', $id))
            ->when($filters['from_date'] ?? null, fn (Builder $query, string $date): Builder => $query->whereDate("a.{$dateColumn}", '>=', $date))
            ->when($filters['to_date'] ?? null, fn (Builder $query, string $date): Builder => $query->whereDate("a.{$dateColumn}", '<=', $date));
    }
}
