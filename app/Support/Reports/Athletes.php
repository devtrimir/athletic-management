<?php

declare(strict_types=1);

namespace App\Support\Reports;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

/** The athletes of an organisation with the details every list of athletes shows (table alias `m`). */
class Athletes
{
    /** @param  array<string, mixed>  $filters  Only `sport_id` and `posting` are used. */
    public static function query(int $orgId, array $filters): Builder
    {
        $query = DB::table('members as m')
            ->leftJoin('units as u', 'u.id', '=', 'm.current_unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'm.posting_district_id')
            ->select(['m.id', 'm.full_name as name', 'm.pno', 'm.rank', 'm.player_category as category'])
            ->selectRaw('COALESCE(u.name, d.name) as posting')
            ->where('m.organization_id', $orgId)
            ->whereNull('m.deleted_at')
            ->when($filters['sport_id'] ?? null, fn (Builder $query, int $sportId): Builder => $query->whereExists(
                fn (Builder $query): Builder => $query
                    ->selectRaw('1')
                    ->from('member_sport')
                    ->whereColumn('member_sport.member_id', 'm.id')
                    ->where('member_sport.sport_id', $sportId)
            ));

        return Posting::apply($query, $filters['posting'] ?? null);
    }
}
