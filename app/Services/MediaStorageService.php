<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\MediaFile;
use App\Models\Member;
use App\Models\Participation;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * Stores and removes member photos on the private disk. They are only served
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
     * @param  array{caption?: string|null, tag?: string|null}  $details
     */
    public function store(Member $member, Member|Participation $owner, UploadedFile $file, User $uploader, array $details = []): MediaFile
    {
        $path = $this->pathService->buildPath($member, $file);
        Storage::disk(self::DISK)->putFileAs(dirname($path), $file, basename($path));

        $mediaFile = $owner->media()->create([
            'organization_id' => $member->organization_id,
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
