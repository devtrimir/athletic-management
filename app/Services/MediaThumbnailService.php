<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\MediaFile;
use GdImage;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Small private copies of member photos, so the Media tab does not load full-size files.
 *
 * They are made on upload, or on first view for photos that have none yet.
 */
class MediaThumbnailService
{
    /** Longest side. Sharp enough for the two-column "large" view. */
    private const MAX_SIDE = 640;

    private const QUALITY = 75;

    /** GD keeps 4 bytes per pixel; the rest is overhead. */
    private const BYTES_PER_PIXEL = 5;

    /** Storage path of the thumbnail, or null when the photo cannot be scaled down. */
    public function pathFor(MediaFile $mediaFile): ?string
    {
        if ($mediaFile->disk !== MediaStorageService::DISK) {
            return null;
        }

        $path = $this->thumbnailPath($mediaFile);

        if (Storage::disk($mediaFile->disk)->exists($path)) {
            return $path;
        }

        $image = $this->loadScaled(Storage::disk($mediaFile->disk)->path($mediaFile->path));

        if ($image === null) {
            return null;
        }

        $this->save($image, $path);

        return $path;
    }

    public function delete(MediaFile $mediaFile): void
    {
        Storage::disk(MediaStorageService::DISK)->delete($this->thumbnailPath($mediaFile));
    }

    private function thumbnailPath(MediaFile $mediaFile): string
    {
        return dirname($mediaFile->path).'/thumbnails/'.pathinfo($mediaFile->path, PATHINFO_FILENAME).'.webp';
    }

    private function loadScaled(string $file): ?GdImage
    {
        $info = @getimagesize($file);

        if ($info === false || ! $this->fitsInMemory($info[0] * $info[1])) {
            return null;
        }

        $image = match ($info[2]) {
            IMAGETYPE_JPEG => @imagecreatefromjpeg($file),
            IMAGETYPE_PNG => @imagecreatefrompng($file),
            IMAGETYPE_WEBP => @imagecreatefromwebp($file),
            default => false,
        };

        if ($image === false) {
            return null;
        }

        $image = $this->scaleDown($image);

        return $info[2] === IMAGETYPE_JPEG ? $this->upright($image, $file) : $image;
    }

    /** Running out of memory cannot be caught, so very large photos are skipped up front. */
    private function fitsInMemory(int $pixels): bool
    {
        $limit = ini_parse_quantity((string) ini_get('memory_limit'));

        return $limit <= 0 || $pixels * self::BYTES_PER_PIXEL < $limit - memory_get_usage();
    }

    /** Phones save photos sideways with a rotation note, which the thumbnail would lose. */
    private function upright(GdImage $image, string $file): GdImage
    {
        $orientation = function_exists('exif_read_data') ? (@exif_read_data($file)['Orientation'] ?? 1) : 1;
        $angle = match ($orientation) {
            3 => 180,
            6 => 270,
            8 => 90,
            default => 0,
        };

        return $angle === 0 ? $image : (imagerotate($image, $angle, 0) ?: $image);
    }

    private function scaleDown(GdImage $image): GdImage
    {
        $scale = self::MAX_SIDE / max(imagesx($image), imagesy($image));

        if ($scale >= 1) {
            return $image;
        }

        $width = max(1, (int) round(imagesx($image) * $scale));
        $height = max(1, (int) round(imagesy($image) * $scale));

        return imagescale($image, $width, $height) ?: $image;
    }

    /** Written under a temporary name first, so another request never reads half a file. */
    private function save(GdImage $image, string $path): void
    {
        imagepalettetotruecolor($image);
        imagesavealpha($image, true);

        ob_start();
        imagewebp($image, null, self::QUALITY);
        $contents = (string) ob_get_clean();

        $disk = Storage::disk(MediaStorageService::DISK);
        $temporaryPath = $path.'.'.Str::random(8);
        $disk->put($temporaryPath, $contents);
        $disk->move($temporaryPath, $path);
    }
}
