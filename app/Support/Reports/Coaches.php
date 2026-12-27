<?php

declare(strict_types=1);

namespace App\Support\Reports;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

/** The coaches of an organisation with the same details as Athletes (table alias `c`). */
class Coaches
{
    /** @param  array<string, mixed>  $filters  Only `sport_id`, `posting`, `member_name` and `pno` are used. */
    public static function query(int $orgId, array $filters): Builder
    {
        $query = DB::table('coaches as c')
            ->leftJoin('units as u', 'u.id', '=', 'c.unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'c.district_id')
            ->leftJoin('ranks as r', 'r.id', '=', 'c.rank_master_id')
            ->select(['c.id', 'c.member_id', 'c.full_name as name', 'c.pno', 'r.code as rank'])
            ->selectRaw('COALESCE(u.name, d.name) as posting')
            ->where('c.organization_id', $orgId)
            ->whereNull('c.deleted_at');

        PersonFilters::apply($query, $filters, 'c', 'coach_sport', 'coach_id');

        return Posting::apply($query, $filters['posting'] ?? null, 'c.unit_id', 'c.district_id');
    }
}
