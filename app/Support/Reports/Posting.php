<?php

declare(strict_types=1);

namespace App\Support\Reports;

use App\Models\District;
use App\Models\Unit;
use Illuminate\Database\Query\Builder;

/**
 * Where an athlete is posted: at a unit or in a district, never both. A posting
 * is written as `unit:5` or `district:12`, so one filter covers both.
 */
class Posting
{
    public const RULE = 'regex:/^(unit|district):\d+$/';

    public static function id(?int $unitId, ?int $districtId): ?string
    {
        if ($unitId !== null) {
            return "unit:{$unitId}";
        }

        return $districtId === null ? null : "district:{$districtId}";
    }

    /** Keeps the records with this posting, which are the athletes (table alias `m`) in most reports. */
    public static function apply(
        Builder $query,
        ?string $posting,
        string $unitColumn = 'm.current_unit_id',
        string $districtColumn = 'm.posting_district_id',
    ): Builder {
        if ($posting === null) {
            return $query;
        }

        [$type, $id] = explode(':', $posting);

        return $query->where($type === 'unit' ? $unitColumn : $districtColumn, (int) $id);
    }

    /** @return list<array{value: string, label: string}> */
    public static function options(int $orgId): array
    {
        $units = Unit::query()->where('organization_id', $orgId)->orderBy('name')->pluck('name', 'id');
        $districts = District::query()->orderBy('name')->pluck('name', 'id');

        return [
            ...$units->map(fn (string $name, int $id): array => ['value' => "unit:{$id}", 'label' => $name])->values(),
            ...$districts->map(fn (string $name, int $id): array => ['value' => "district:{$id}", 'label' => $name])->values(),
        ];
    }

    public static function name(int $orgId, string $posting): ?string
    {
        [$type, $id] = explode(':', $posting);

        return $type === 'unit'
            ? Unit::query()->where('organization_id', $orgId)->find((int) $id)?->name
            : District::query()->find((int) $id)?->name;
    }
}
