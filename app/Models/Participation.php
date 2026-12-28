<?php

declare(strict_types=1);

namespace App\Models;

use App\Actions\Points\ScoreParticipation;
use App\Concerns\Auditable;
use App\Concerns\HasMedia;
use App\Observers\AuditObserver;
use Database\Factories\ParticipationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $event_id
 * @property int $member_id
 * @property int|null $team_id
 * @property array<int, int>|null $lineup_member_ids
 * @property int $session_id
 * @property int|null $position
 * @property int|null $event_record_id
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property-read Event $event
 * @property-read Member $member
 * @property-read Team|null $team
 * @property-read SportSession $session
 * @property-read Achievement|null $achievement
 * @property-read ParticipationScore|null $score
 * @property-read EventRecord|null $eventRecord
 * @property-read Collection<int, ParticipationAward> $participationAwards
 */
#[Fillable([
    'event_id',
    'member_id',
    'team_id',
    'lineup_member_ids',
    'session_id',
    'position',
    'event_record_id',
])]
#[ObservedBy([AuditObserver::class])]
class Participation extends Model
{
    /** @use HasFactory<ParticipationFactory> */
    use Auditable, HasFactory, HasMedia;

    /** Keeps stored points in step with the participation. */
    protected static function booted(): void
    {
        static::saved(fn (Participation $participation) => app(ScoreParticipation::class)($participation));
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'lineup_member_ids' => 'array',
        ];
    }

    /** @return BelongsTo<Event, $this> */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /** @return HasOne<ParticipationScore, $this> */
    public function score(): HasOne
    {
        return $this->hasOne(ParticipationScore::class);
    }

    /** @return BelongsTo<Member, $this> */
    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    /** @return BelongsTo<Team, $this> */
    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    /** @return BelongsTo<SportSession, $this> */
    public function session(): BelongsTo
    {
        return $this->belongsTo(SportSession::class, 'session_id');
    }

    /** @return HasOne<Achievement, $this> */
    public function achievement(): HasOne
    {
        return $this->hasOne(Achievement::class);
    }

    /** @return BelongsTo<EventRecord, $this> */
    public function eventRecord(): BelongsTo
    {
        return $this->belongsTo(EventRecord::class);
    }

    /**
     * Those who have the same result: in a team event everyone who took part together,
     * otherwise only this participation.
     *
     * @return Builder<Participation>
     */
    public function sharingResult(): Builder
    {
        if ($this->event->event_type !== 'team' || $this->team_id === null) {
            return self::query()->whereKey($this->id);
        }

        return self::query()
            ->where('event_id', $this->event_id)
            ->where('team_id', $this->team_id);
    }

    /** @return HasMany<ParticipationAward, $this> */
    public function participationAwards(): HasMany
    {
        return $this->hasMany(ParticipationAward::class);
    }

    /**
     * Scope a query to include participations for a given member.
     *
     * @param  Builder<Participation>  $query
     * @return Builder<Participation>
     */
    public function scopeForMember(Builder $query, Member|int $member): Builder
    {
        $memberId = $member instanceof Member ? (int) $member->id : (int) $member;
        $table = $query->getModel()->getTable();

        return $query->where("{$table}.member_id", $memberId);
    }

    /**
     * Leave out participations whose tournament was deleted. Deleting a tournament keeps its
     * events and participations, so event->tournament is null for them. Reports and points
     * leave them out too.
     *
     * @param  Builder<Participation>  $query
     * @return Builder<Participation>
     */
    public function scopeInExistingTournament(Builder $query): Builder
    {
        return $query->whereHas('event.tournament');
    }
}
