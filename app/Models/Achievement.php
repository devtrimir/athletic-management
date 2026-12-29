<?php

declare(strict_types=1);

namespace App\Models;

use App\Actions\Points\ScoreParticipation;
use App\Concerns\Auditable;
use App\Concerns\HasMedia;
use App\Observers\AuditObserver;
use Database\Factories\AchievementFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Support\Carbon;
use Illuminate\Validation\ValidationException;

/**
 * @property int $id
 * @property int $participation_id
 * @property string $medal_type
 * @property int|null $position
 * @property string|null $remarks
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property-read Participation $participation
 */
#[Fillable([
    'participation_id',
    'medal_type',
    'position',
    'remarks',
])]
#[ObservedBy([AuditObserver::class])]
class Achievement extends Model
{
    /** @use HasFactory<AchievementFactory> */
    use Auditable, HasFactory, HasMedia;

    /** A medal change (or removal) changes the stored points. */
    protected static function booted(): void
    {
        $rescore = fn (Achievement $achievement) => app(ScoreParticipation::class)($achievement->participation);
        static::saved($rescore);
        static::deleted($rescore);
        static::deleting(fn (Achievement $achievement) => $achievement->refuseWhileRecordExists());
    }

    /** A record belongs to a medal, so it has to be removed first. */
    private function refuseWhileRecordExists(): void
    {
        if ($this->participation->event_record_id === null) {
            return;
        }

        throw ValidationException::withMessages([
            'medal_type' => __('Remove the record of this result first.'),
        ]);
    }

    /** @return BelongsTo<Participation, $this> */
    public function participation(): BelongsTo
    {
        return $this->belongsTo(Participation::class);
    }

    /** @return MorphMany<AchievementBenefit, $this> */
    public function benefits(): MorphMany
    {
        return $this->morphMany(AchievementBenefit::class, 'benefitable');
    }

    /**
     * Scope a query to include achievements for a given member.
     *
     * @param  Builder<Achievement>  $query
     * @return Builder<Achievement>
     */
    public function scopeForMember(Builder $query, Member|int $member): Builder
    {
        return $query->whereHas('participation', fn (Builder $q) => $q->forMember($member));
    }

    /**
     * What a coach won as an athlete, from all athlete records of the coach's own person.
     *
     * @param  Builder<Achievement>  $query
     * @param  Collection<int, Member>  $ownAthletes  See Coach::ownAthletes().
     * @return Builder<Achievement>
     */
    public function scopeWonByAthletes(Builder $query, Collection $ownAthletes): Builder
    {
        return $query->whereHas('participation', fn (Builder $q) => $q->whereIn('member_id', $ownAthletes->modelKeys()));
    }

    /**
     * Leave out achievements won in a tournament that was deleted.
     *
     * @param  Builder<Achievement>  $query
     * @return Builder<Achievement>
     */
    public function scopeInExistingTournament(Builder $query): Builder
    {
        return $query->whereHas('participation.event.tournament');
    }
}
