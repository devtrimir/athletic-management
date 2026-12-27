<?php

declare(strict_types=1);

namespace App\Support\Reports;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

/** The athletes of an organisation with the details every list of athletes shows (table alias `m`). */
class Athletes
{
    /** @param  array<string, mixed>  $filters  Only `sport_id`, `posting`, `member_name` and `pno` are used. */
    public static function query(int $orgId, array $filters): Builder
    {
        $query = DB::table('members as m')
            ->leftJoin('units as u', 'u.id', '=', 'm.current_unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'm.posting_district_id')
            ->select(['m.id', 'm.full_name as name', 'm.pno', 'm.rank', 'm.player_category as category'])
            ->selectRaw('COALESCE(u.name, d.name) as posting')
            ->where('m.organization_id', $orgId)
            ->whereNull('m.deleted_at');

        PersonFilters::apply($query, $filters, 'm', 'member_sport', 'member_id');

        return Posting::apply($query, $filters['posting'] ?? null);
    }
}
