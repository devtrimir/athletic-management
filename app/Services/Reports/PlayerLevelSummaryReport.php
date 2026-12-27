<?php

declare(strict_types=1);

namespace App\Services\Reports;

use App\Support\Reports\MedalsFilters;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class PlayerLevelSummaryReport
{
    /** Canonical display order for player levels. */
    private const array LEVEL_ORDER = ['ZONAL', 'NATIONAL', 'INTERNATIONAL', 'AIPSC'];

    /**
     * Return ACTIVE member counts grouped by player_level.
     *
     * Only levels with at least one qualifying member are included.
     * Rows are ordered by canonical level progression:
     * ZONAL → NATIONAL → INTERNATIONAL → AIPSC.
     *
     * @param  array<string, mixed>  $filters  Keys of MedalsFilters, as lists or as the older single keys.
     * @return Collection<int, array{player_level: string, total: int}>
     */
    public function run(int $orgId, array $filters): Collection
    {
        $filters = MedalsFilters::withLegacyKeys($filters);
        $unitIds = $filters['unit_ids'] ?? [];

        $rows = DB::table('members')
            ->select([
                'player_level',
                DB::raw('COUNT(*) as total'),
            ])
            ->where('organization_id', $orgId)
            ->where('current_status', 'ACTIVE')
            ->whereNull('deleted_at')
            ->when($unitIds, fn ($q) => $q->whereIn('current_unit_id', $unitIds))
            ->groupBy('player_level')
            ->get();

        // Sort in PHP to remain DB-agnostic (MySQL FIELD() is not available in SQLite).
        $order = array_flip(self::LEVEL_ORDER);

        return $rows
            ->sortBy(fn (object $row): int => $order[$row->player_level] ?? 99)
            ->values()
            ->map(fn (object $row): array => [
                'player_level' => $row->player_level,
                'total' => (int) $row->total,
            ]);
    }
}
