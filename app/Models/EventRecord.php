<?php

declare(strict_types=1);

namespace App\Models;

use App\Concerns\Auditable;
use App\Concerns\Tenanted;
use App\Observers\AuditObserver;
use Database\Factories\EventRecordFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * A record set in an event: by one athlete, or by all who took part together in a team event.
 *
 * @property int $id
 * @property int $organization_id
 * @property int $event_id
 * @property string|null $previous_record Null when this is the first record.
 * @property int|null $previous_holder_member_id
 * @property string|null $previous_holder_name Also filled for a holder who is in the system.
 * @property string $new_record
 * @property string|null $remarks
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property-read Event $event
 * @property-read Collection<int, Participation> $participations
 */
#[Fillable([
    'organization_id',
    'event_id',
    'previous_record',
    'previous_holder_member_id',
    'previous_holder_name',
    'new_record',
    'remarks',
])]
#[ObservedBy([AuditObserver::class])]
class EventRecord extends Model
{
    /** @use HasFactory<EventRecordFactory> */
    use Auditable, HasFactory, Tenanted;

    /** @return BelongsTo<Event, $this> */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /**
     * What the pages show and the record form edits.
     *
     * @return array<string, mixed>
     */
    public function details(): array
    {
        return $this->only([
            'previous_record',
            'previous_holder_member_id',
            'previous_holder_name',
            'new_record',
            'remarks',
        ]);
    }

    /** @return HasMany<Participation, $this> Those who set the record. */
    public function participations(): HasMany
    {
        return $this->hasMany(Participation::class);
    }
}
