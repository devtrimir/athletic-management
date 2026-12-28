<?php

declare(strict_types=1);

namespace App\Models;

use App\Concerns\Auditable;
use App\Concerns\HasHomeDistrict;
use App\Concerns\HasMedia;
use App\Concerns\Tenanted;
use App\Models\Scopes\BelongsToOrganization;
use App\Observers\AuditObserver;
use App\Services\MemberCodeGenerator;
use App\Services\Members\MemberDeletionService;
use Database\Factories\CoachFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection as SupportCollection;
use Illuminate\Support\Facades\DB;

/**
 * @property int $id
 * @property int $organization_id
 * @property int|null $member_id
 * @property string $full_name
 * @property string|null $full_name_en
 * @property string|null $father_name
 * @property string|null $pno
 * @property string|null $mobile
 * @property string|null $blood_group
 * @property string|null $display_name
 * @property string|null $email
 * @property string|null $gender
 * @property Carbon|null $date_of_birth
 * @property string $coach_status
 * @property string|null $bio
 * @property string|null $address
 * @property string|null $photo_path
 * @property int|null $home_district_id
 * @property string|null $other_home_district
 * @property int|null $district_id
 * @property int|null $unit_id
 * @property int|null $nis_master_id
 * @property int|null $tier_master_id
 * @property int|null $rank_master_id
 * @property string|null $initial_rank The code of the rank at hiring, or its text when it is not in the list.
 * @property Carbon|null $joining_date
 * @property Carbon|null $promotion_date
 * @property Carbon|null $deleted_at
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property-read Organization $organization
 * @property-read Member|null $member
 * @property-read District|null $homeDistrict
 * @property-read string|null $resolved_home_district
 * @property-read Collection<int, CoachAlias> $aliases
 * @property-read Collection<int, CoachStatusHistory> $statusHistory
 * @property-read Collection<int, CoachCertification> $certifications
 * @property-read Collection<int, CoachPromotion> $promotions
 * @property-read Collection<int, Sport> $sports
 * @property-read Collection<int, CoachAssignment> $assignmentHistory
 * @property-read Collection<int, CoachAssignment> $currentAssignments
 * @property-read CoachAssignment|null $currentAssignment
 */
#[Fillable([
    'organization_id',
    'member_id',
    'full_name',
    'full_name_en',
    'father_name',
    'pno',
    'mobile',
    'blood_group',
    'home_district_id',
    'other_home_district',
    'district_id',
    'unit_id',
    'nis_master_id',
    'tier_master_id',
    'rank_master_id',
    'initial_rank',
    'joining_date',
    'promotion_date',
    'display_name',
    'display_name_en',
    'email',
    'gender',
    'date_of_birth',
    'coach_status',
    'bio',
    'address',
    'photo_path',
])]
#[ObservedBy([AuditObserver::class])]
class Coach extends Model
{
    /** @use HasFactory<CoachFactory> */
    use Auditable, HasFactory, HasHomeDistrict, HasMedia, SoftDeletes, Tenanted;

    /** @var list<string> */
    public const STATUSES = [
        'ACTIVE',
        'INACTIVE',
        'TRANSFERRED',
        'RETIRED',
        'RESIGNED',
        'DISMISSED',
        'DECEASED',
        'SUSPENDED',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'date_of_birth' => 'date:Y-m-d',
            'joining_date' => 'date:Y-m-d',
            'promotion_date' => 'date:Y-m-d',
            'deleted_at' => 'datetime',
        ];
    }

    public function district(): BelongsTo
    {
        return $this->belongsTo(District::class);
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function nisMaster(): BelongsTo
    {
        return $this->belongsTo(NisMaster::class, 'nis_master_id');
    }

    /** @return BelongsTo<TournamentTier, $this> */
    public function tierMaster(): BelongsTo
    {
        return $this->belongsTo(TournamentTier::class, 'tier_master_id');
    }

    public function rankMaster(): BelongsTo
    {
        return $this->belongsTo(Rank::class, 'rank_master_id');
    }

    /** @return BelongsTo<Organization, $this> */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    /** @return BelongsTo<Member, $this> */
    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    /** @return HasMany<CoachAlias, $this> */
    public function aliases(): HasMany
    {
        return $this->hasMany(CoachAlias::class);
    }

    /** @return HasMany<CoachStatusHistory, $this> */
    public function statusHistory(): HasMany
    {
        return $this->hasMany(CoachStatusHistory::class);
    }

    /** @return HasMany<CoachCertification, $this> */
    public function certifications(): HasMany
    {
        return $this->hasMany(CoachCertification::class);
    }

    /** @return HasMany<CoachPromotion, $this> */
    public function promotions(): HasMany
    {
        return $this->hasMany(CoachPromotion::class);
    }

    /** @return HasMany<CoachSpecialAchievement, $this> */
    public function specialAchievements(): HasMany
    {
        return $this->hasMany(CoachSpecialAchievement::class)->latest('awarded_on')->latest('id');
    }

    /** @return HasMany<CoachPlayingAchievement, $this> */
    public function playingAchievements(): HasMany
    {
        return $this->hasMany(CoachPlayingAchievement::class)->latest('achieved_on')->latest('id');
    }

    /** @return BelongsToMany<Sport, $this> */
    public function sports(): BelongsToMany
    {
        return $this->belongsToMany(Sport::class, 'coach_sport')
            ->using(CoachSport::class)
            ->withPivot(['id', 'is_primary', 'level_master_id', 'level', 'sport_event', 'effective_from', 'effective_to', 'notes'])
            ->withTimestamps();
    }

    /** @return HasMany<CoachAssignment, $this> */
    public function assignmentHistory(): HasMany
    {
        return $this->hasMany(CoachAssignment::class);
    }

    /** @return HasMany<CoachAssignment, $this> */
    public function currentAssignments(): HasMany
    {
        return $this->hasMany(CoachAssignment::class)->current();
    }

    /** @return HasMany<CoachAssignment, $this> */
    public function activeCurrentSessionAssignments(): HasMany
    {
        return $this->hasMany(CoachAssignment::class)->inActiveTeam();
    }

    /** @return HasOne<CoachAssignment, $this> */
    public function currentAssignment(): HasOne
    {
        return $this->hasOne(CoachAssignment::class)
            ->current()
            ->latest('assigned_at')
            ->latest('id');
    }

    public function getDisplayNameAttribute(): string
    {
        return ($this->attributes['display_name'] ?? null) ?: $this->full_name;
    }

    public function getProfileStatusBadgeAttribute(): string
    {
        return match ($this->coach_status) {
            'ACTIVE' => 'Active',
            'INACTIVE' => 'Inactive',
            'RETIRED' => 'Retired',
            'TRANSFERRED' => 'Transferred',
            'RESIGNED' => 'Resigned',
            'DISMISSED' => 'Dismissed',
            'DECEASED' => 'Deceased',
            'SUSPENDED' => 'Suspended',
            default => 'Unknown',
        };
    }

    public function getActiveAssignmentAttribute(): ?CoachAssignment
    {
        return $this->currentAssignment;
    }

    public function hasActiveCurrentSessionTeamAssignment(): bool
    {
        return $this->activeCurrentSessionAssignments()->exists();
    }

    /**
     * Scope query to only coaches who are linked to an athlete (Member) record.
     *
     * @param  Builder<Coach>  $query
     * @return Builder<Coach>
     */
    public function scopePlayerCoaches(Builder $query): Builder
    {
        return $query->whereNotNull('member_id');
    }

    /**
     * The athlete records of the coach's own person: the linked one and any with the same P.No.
     * Archived ones count too, because archiving removes the link but not the medals won.
     *
     * @return Collection<int, Member> The linked one first, archived ones last.
     */
    public function ownAthletes(): Collection
    {
        if ($this->member_id === null && empty($this->pno)) {
            return new Collection;
        }

        return Member::withoutGlobalScope(BelongsToOrganization::class)
            ->withTrashed()
            ->where('organization_id', $this->organization_id)
            ->where(fn (Builder $query) => $query
                ->where('id', $this->member_id)
                ->when(! empty($this->pno), fn (Builder $query) => $query->orWhere('pno', $this->pno)))
            ->orderByDesc('id')
            ->get()
            ->sortBy(fn (Member $member): array => [$member->trashed(), $member->id !== $this->member_id])
            ->values();
    }

    /**
     * The ids of `ownAthletes()` for many saved coaches in one query.
     *
     * @param  list<int>  $coachIds
     * @return array<int, list<int>> By the id of the coach.
     */
    public static function ownAthleteIds(array $coachIds): array
    {
        return DB::table('coaches as c')
            ->join('members as m', fn (JoinClause $join) => $join
                ->on('m.organization_id', '=', 'c.organization_id')
                ->where(fn (JoinClause $own) => $own
                    ->on('m.id', '=', 'c.member_id')
                    ->orOn(fn (JoinClause $pno) => $pno->on('m.pno', '=', 'c.pno')->where('c.pno', '<>', ''))))
            ->whereIn('c.id', $coachIds)
            ->get(['c.id as coach_id', 'm.id as member_id'])
            ->groupBy('coach_id')
            ->map(fn (SupportCollection $athletes): array => $athletes->pluck('member_id')->all())
            ->all();
    }

    /**
     * Ensure the coach has a linked athlete (Member) profile.
     * Links the coach's own athlete record, and restores it when it was archived, so that one
     * person never gets a second one. Only a coach without any gets a new profile.
     */
    public function ensureLinkedMember(): Member
    {
        $ownAthlete = $this->ownAthletes()->first();

        if ($ownAthlete !== null) {
            if ($ownAthlete->trashed()) {
                app(MemberDeletionService::class)->restore($ownAthlete, auth()->user());
                $this->refresh(); // Restoring links the coach again.
            }

            $this->update(['member_id' => $ownAthlete->id]);

            return $ownAthlete;
        }

        $generator = app(MemberCodeGenerator::class);
        $memberCode = $generator->next((int) $this->organization_id);
        $rankCode = $this->rankMaster?->code;
        // Without a home district the posting stands in, as before coaches had one.
        $homeDistrictId = $this->other_home_district ? null : ($this->home_district_id ?? $this->district_id);

        $newMember = Member::create([
            'organization_id' => $this->organization_id,
            'member_code' => $memberCode,
            'pno' => $this->pno,
            'full_name' => $this->full_name,
            'full_name_normalized' => $this->full_name_en,
            'father_name' => $this->father_name,
            'rank' => $rankCode,
            'initial_rank' => $this->initial_rank ?? $rankCode,
            'joining_date' => $this->joining_date,
            'promotion_date' => $this->promotion_date,
            'gender' => $this->gender ?? 'M',
            'dob' => $this->date_of_birth,
            'mobile' => $this->mobile,
            'email' => $this->email,
            'home_address' => $this->address,
            'blood_group' => $this->blood_group,
            'home_district_id' => $homeDistrictId,
            'other_home_district' => $this->other_home_district,
            'posting_district_id' => $this->unit_id ? null : $this->district_id,
            'current_unit_id' => $this->unit_id,
            'photo_path' => $this->photo_path,
            'current_status' => 'ACTIVE',
            'player_category' => 'SKILLED',
            'player_level' => 'STATE',
            'sport_id' => $this->sports()->wherePivot('is_primary', true)->value('sports.id') ?? $this->sports()->first()?->id,
        ]);

        $this->update(['member_id' => $newMember->id]);

        return $newMember;
    }
}
