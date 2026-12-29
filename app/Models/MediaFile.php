<?php

declare(strict_types=1);

namespace App\Models;

use App\Concerns\Auditable;
use App\Concerns\Tenanted;
use App\Observers\AuditObserver;
use Database\Factories\MediaFileFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $organization_id
 * @property string $mediable_type
 * @property int $mediable_id
 * @property string $disk
 * @property string $path
 * @property string $original_name
 * @property string $mime_type
 * @property int $size_bytes
 * @property string|null $caption
 * @property string|null $tag Set on photos uploaded straight to a member, coach or team prabhari
 * @property int $uploaded_by
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property-read Participation|Achievement|Member|Coach|Incharge|null $mediable
 * @property-read User|null $uploader
 */
#[Fillable([
    'organization_id',
    'mediable_type',
    'mediable_id',
    'disk',
    'path',
    'original_name',
    'mime_type',
    'size_bytes',
    'caption',
    'tag',
    'uploaded_by',
])]
#[ObservedBy([AuditObserver::class])]
class MediaFile extends Model
{
    /** @use HasFactory<MediaFileFactory> */
    use Auditable, HasFactory, Tenanted;

    /** @return MorphTo<Model, $this> */
    public function mediable(): MorphTo
    {
        return $this->morphTo();
    }

    /** @return BelongsTo<User, $this> */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    /** Address that shows the photo inside the application. The file itself is private. */
    public function url(): string
    {
        return route('media.show', $this);
    }

    /** The participation the photo was uploaded from, or null when it belongs to a person directly. */
    public function participation(): ?Participation
    {
        return $this->mediable instanceof Participation ? $this->mediable : null;
    }

    /** The tag given by the uploader, or the event and tournament the photo came from. */
    public function displayTag(): ?string
    {
        $event = $this->participation()?->event;

        return $this->tag
            ?? collect([$event?->name, $event?->tournament?->name])->filter()->join(' · ')
            ?: null;
    }

    /**
     * What a download entry in the audit log says about the photo.
     *
     * @return array{original_name: string, tag: string|null, mediable_type: string, mediable_id: int}
     */
    public function auditSummary(): array
    {
        return [
            'original_name' => $this->original_name,
            'tag' => $this->displayTag(),
            'mediable_type' => $this->mediable_type,
            'mediable_id' => $this->mediable_id,
        ];
    }
}
