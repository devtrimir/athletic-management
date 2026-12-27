<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\Achievement;
use App\Models\MediaFile;
use App\Models\Member;
use App\Models\Participation;
use App\Models\Scopes\BelongsToOrganization;
use App\Services\MediaPathService;
use App\Services\MediaStorageService;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

#[Signature('media:move-to-private {--dry-run : Show what would move without changing anything}')]
#[Description('Move photos uploaded before private storage from the public disk to members/{member_code}')]
class MoveMediaToPrivateStorage extends Command
{
    public function handle(MediaPathService $pathService): int
    {
        $moved = 0;
        $skipped = 0;

        MediaFile::withoutGlobalScope(BelongsToOrganization::class)
            ->where('disk', 'public')
            ->eachById(function (MediaFile $file) use ($pathService, &$moved, &$skipped): void {
                $member = $this->memberOf($file);

                if ($member === null || ! Storage::disk('public')->exists($file->path)) {
                    $this->warn("Photo {$file->id} skipped: its member or file is missing.");
                    $skipped++;

                    return;
                }

                $newPath = $pathService->pathFor($member, pathinfo($file->path, PATHINFO_EXTENSION));
                $this->line("Photo {$file->id}: {$file->path} -> {$newPath}");

                if (! $this->option('dry-run')) {
                    $this->move($file, $newPath);
                }

                $moved++;
            });

        $this->info(($this->option('dry-run') ? 'Would move' : 'Moved')." {$moved} photo(s), skipped {$skipped}.");

        return $skipped === 0 ? self::SUCCESS : self::FAILURE;
    }

    /** The public copy goes last, so a failure part way never loses a photo. */
    private function move(MediaFile $file, string $newPath): void
    {
        $oldPath = $file->path;
        $stream = Storage::disk('public')->readStream($oldPath);

        if (! Storage::disk(MediaStorageService::DISK)->writeStream($newPath, $stream)) {
            throw new \RuntimeException("Could not write {$newPath}.");
        }

        $file->updateQuietly(['disk' => MediaStorageService::DISK, 'path' => $newPath]);
        Storage::disk('public')->delete($oldPath);
    }

    private function memberOf(MediaFile $file): ?Member
    {
        $participation = match ($file->mediable_type) {
            Participation::class => Participation::find($file->mediable_id),
            Achievement::class => Achievement::find($file->mediable_id)?->participation,
            default => null,
        };

        return $participation === null
            ? null
            : Member::withoutGlobalScopes()->find($participation->member_id);
    }
}
