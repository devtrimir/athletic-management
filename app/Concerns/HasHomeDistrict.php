<?php

declare(strict_types=1);

namespace App\Concerns;

use App\Models\District;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * For a person whose home district is picked from the list, or typed when it is
 * outside the state (`home_district_id` or `other_home_district`, never both).
 */
trait HasHomeDistrict
{
    /** @return BelongsTo<District, $this> */
    public function homeDistrict(): BelongsTo
    {
        return $this->belongsTo(District::class, 'home_district_id');
    }

    /** @return Attribute<string|null, never> */
    protected function resolvedHomeDistrict(): Attribute
    {
        return Attribute::make(
            get: fn (): ?string => $this->homeDistrict?->name ?? $this->other_home_district,
        );
    }

    /** @return array{id: int|null, name: string, is_other: bool}|null */
    public function homeDistrictDetails(): ?array
    {
        if ($this->homeDistrict) {
            return ['id' => $this->homeDistrict->id, 'name' => $this->homeDistrict->name, 'is_other' => false];
        }

        if ($this->other_home_district) {
            return ['id' => null, 'name' => $this->other_home_district, 'is_other' => true];
        }

        return null;
    }
}
