<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Reports\MedalsFilters;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class UnitHeadcountReport
{
    /**
     * Return per-unit athlete headcount, pivoted by player_category (GD / SPORTS_QUOTA).
     *
     * @param  array<string, mixed>  $filters  Keys of MedalsFilters, as lists or as the older single keys.
     * @return Collection<int, array{unit: array{id: int, name: string, name: string, unit_type: string}, total: int, GD: int, SPORTS_QUOTA: int}>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $filters = MedalsFilters::withLegacyKeys($filters);
        $unitIds = $filters['unit_ids'] ?? [];

        $rows = DB::table('units as u')
            ->join('unit_types as ut', 'ut.id', '=', 'u.unit_type_id')
            ->leftJoin('members as m', function ($join) use ($orgId): void {
                $join->on('m.current_unit_id', '=', 'u.id')
                    ->where('m.organization_id', $orgId)
                    ->whereNull('m.deleted_at')
                    ->where('m.current_status', 'ACTIVE');
            })
            ->select([
                'u.id',
                'u.name',
                'ut.code as unit_type',
                'ut.sort_order as unit_type_sort_order',
                DB::raw('COUNT(m.id) as total'),
                DB::raw("SUM(CASE WHEN m.player_category = 'GD'      THEN 1 ELSE 0 END) as gd_count"),
                DB::raw("SUM(CASE WHEN m.player_category = 'SPORTS_QUOTA' THEN 1 ELSE 0 END) as sports_quota_count"),
            ])
            ->where('u.organization_id', $orgId)
            ->when($unitIds, fn ($q) => $q->whereIn('u.id', $unitIds))
            ->groupBy('u.id', 'u.name', 'ut.code', 'ut.sort_order')
            ->orderBy('ut.sort_order')
            ->orderBy('u.name')
            ->get();

        return $rows->map(fn (object $row): array => [
            'unit' => [
                'id' => (int) $row->id,
                'name' => (string) $row->name,
                'unit_type' => (string) $row->unit_type,
            ],
            'total' => (int) $row->total,
            'GD' => (int) ($row->gd_count ?? $row->gd ?? $row->GD ?? 0),
            'SPORTS_QUOTA' => (int) ($row->sports_quota_count ?? $row->sports_quota ?? $row->SPORTS_QUOTA ?? 0),
        ]);
    }
}
