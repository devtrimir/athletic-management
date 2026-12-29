<?php

declare(strict_types=1);

namespace App\Support\Reports;

use Illuminate\Database\Query\Builder;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

/** The team in-charges of an organisation with the same details as Athletes (table alias `i`). */
class Incharges
{
    /** @param  array<string, mixed>  $filters  Only `sport_id`, `posting`, `member_name` and `pno` are used. */
    public static function query(int $orgId, array $filters): Builder
    {
        $query = DB::table('incharges as i')
            ->leftJoin('units as u', 'u.id', '=', 'i.unit_id')
            ->leftJoin('districts as d', 'd.id', '=', 'i.district_id')
            ->select(['i.id', 'i.full_name as name', 'i.pno', 'i.rank'])
            ->selectRaw('COALESCE(u.name, d.name) as posting')
            ->where('i.organization_id', $orgId)
            ->whereNull('i.deleted_at')
            // An in-charge has no sports, only teams.
            ->when($filters['sport_id'] ?? null, fn (Builder $query, int $sportId): Builder => $query->whereExists(
                fn (Builder $teams): Builder => $teams
                    ->selectRaw('1')
                    ->from('team_incharge_assignments as ia')
                    ->join('teams as t', 't.id', '=', 'ia.team_id')
                    ->whereColumn('ia.incharge_id', 'i.id')
                    ->where('ia.is_current', true)
                    ->whereNull('ia.deleted_at')
                    ->where('t.sport_id', $sportId)
            ));

        PersonFilters::apply($query, Arr::except($filters, 'sport_id'), 'i', '', '');

        return Posting::apply($query, $filters['posting'] ?? null, 'i.unit_id', 'i.district_id');
    }
}
