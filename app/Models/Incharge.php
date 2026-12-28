<?php

declare(strict_types=1);

namespace App\Models;

use App\Concerns\Auditable;
use App\Concerns\HasHomeDistrict;
use App\Concerns\Tenanted;
use App\Observers\AuditObserver;
use Database\Factories\InchargeFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Carbon;

/**
 * @property Carbon|null $date_of_birth
 * @property Carbon|null $joining_date
 * @property Carbon|null $promotion_date
 */
#[Fillable([
    'organization_id',
    'full_name',
    'full_name_en',
    'pno',
    'rank',
    'rank_en',
    'father_name',
    'gender',
    'date_of_birth',
    'blood_group',
    'mobile',
    'email',
    'address',
    'home_district_id',
    'other_home_district',
    'unit_id',
    'district_id',
    'joining_date',
    'initial_rank',
    'promotion_date',
    'is_active',
    'remarks',
    'photo_path',
])]
#[ObservedBy([AuditObserver::class])]
class Incharge extends Model
{
    /** @use HasFactory<InchargeFactory> */
    use Auditable, HasFactory, HasHomeDistrict, SoftDeletes, Tenanted;

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'date_of_birth' => 'date:Y-m-d',
            'joining_date' => 'date:Y-m-d',
            'promotion_date' => 'date:Y-m-d',
        ];
    }

    /** @return BelongsTo<Organization, $this> */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    /**
     * The district of the posting; the home district is separate.
     *
     * @return BelongsTo<District, $this>
     */
    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class);
    }

    /** @return BelongsTo<Unit, $this> */
    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    /** @return HasMany<TeamInchargeAssignment, $this> */
    public function assignments(): HasMany
    {
        return $this->hasMany(TeamInchargeAssignment::class)->latest('assigned_at');
    }

    /** @return HasMany<TeamInchargeAssignment, $this> */
    public function currentAssignments(): HasMany
    {
        return $this->hasMany(TeamInchargeAssignment::class)->where('is_current', true);
    }

    /** @return HasMany<InchargeSpecialAchievement, $this> */
    public function specialAchievements(): HasMany
    {
        return $this->hasMany(InchargeSpecialAchievement::class);
    }

    /** @return HasMany<InchargeAchievement, $this> */
    public function achievements(): HasMany
    {
        return $this->hasMany(InchargeAchievement::class);
    }

    /** @param Builder<Incharge> $query */
    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true);
    }
}
