<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Coach;
use App\Models\Incharge;
use App\Models\MediaFile;
use App\Models\Member;
use App\Models\Participation;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * Stores and removes photos of members, coaches and team prabharis on the private disk. They are only served
 * through MediaFileController, which checks access and logs downloads.
 */
class MediaStorageService
{
    public const DISK = 'local';

    public function __construct(
        private readonly MediaPathService $pathService,
        private readonly MediaThumbnailService $thumbnails,
    ) {}

    /**
     * The person decides the folder. The owner is the same person, or a participation of a member.
     *
     * @param  array{caption?: string|null, tag?: string|null}  $details
     */
    public function store(Member|Coach|Incharge $person, Member|Participation|Coach|Incharge $owner, UploadedFile $file, User $uploader, array $details = []): MediaFile
    {
        $path = $this->pathService->buildPath($person, $file);
        Storage::disk(self::DISK)->putFileAs(dirname($path), $file, basename($path));

        $mediaFile = $owner->media()->create([
            'organization_id' => $person->organization_id,
            'disk' => self::DISK,
            'path' => $path,
            'original_name' => $file->getClientOriginalName(),
            'mime_type' => $file->getMimeType() ?? 'image/jpeg',
            'size_bytes' => $file->getSize(),
            'caption' => $details['caption'] ?? null,
            'tag' => $details['tag'] ?? null,
            'uploaded_by' => $uploader->id,
        ]);

        $this->thumbnails->pathFor($mediaFile);

        return $mediaFile->load('uploader');
    }

    public function delete(MediaFile $mediaFile): void
    {
        $mediaFile->delete();
        Storage::disk($mediaFile->disk)->delete($mediaFile->path);
        $this->thumbnails->delete($mediaFile);
    }
}
