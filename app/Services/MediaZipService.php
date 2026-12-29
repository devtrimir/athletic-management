<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\MediaFile;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use ZipArchive;

/** Downloads several photos of one person as one ZIP. Every photo in it gets its own audit entry. */
class MediaZipService
{
    public function __construct(private readonly AuditLogger $audit) {}

    /**
     * @param  Builder<MediaFile>  $photos  All photos of the person, so an ID of someone else is left out
     * @param  list<int>  $ids
     */
    public function download(Builder $photos, array $ids, string $fileName): BinaryFileResponse
    {
        $files = $photos
            ->whereIn('id', $ids)
            ->get()
            ->filter(fn (MediaFile $file): bool => Storage::disk($file->disk)->exists($file->path));

        abort_if($files->isEmpty(), 404);

        $zipPath = $this->buildZip($files);
        $files->each(fn (MediaFile $file) => $this->audit->log('downloaded', $file, $file->auditSummary()));

        return response()
            ->download($zipPath, $fileName, ['Cache-Control' => 'private, no-store'])
            ->deleteFileAfterSend();
    }

    /**
     * @param  Collection<int, MediaFile>  $files
     */
    private function buildZip(Collection $files): string
    {
        $zipPath = (string) tempnam(sys_get_temp_dir(), 'media-');
        $zip = new ZipArchive;

        if ($zip->open($zipPath, ZipArchive::OVERWRITE) !== true) {
            throw new RuntimeException('Could not create the photo ZIP.');
        }

        foreach ($files as $file) {
            // The id keeps two photos with the same name apart.
            $name = $file->id.'-'.basename(str_replace('\\', '/', $file->original_name));
            $zip->addFile(Storage::disk($file->disk)->path($file->path), $name);
            // Photos are already compressed.
            $zip->setCompressionName($name, ZipArchive::CM_STORE);
        }

        if (! $zip->close()) {
            throw new RuntimeException('Could not write the photo ZIP.');
        }

        return $zipPath;
    }
}
