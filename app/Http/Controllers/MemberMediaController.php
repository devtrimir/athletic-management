<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\DownloadMemberMediaRequest;
use App\Http\Requests\StoreMemberMediaRequest;
use App\Http\Resources\MediaFileResource;
use App\Models\MediaFile;
use App\Models\Member;
use App\Services\AuditLogger;
use App\Services\MediaStorageService;
use App\Support\Members\MemberMediaLibrary;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use ZipArchive;

class MemberMediaController extends Controller
{
    /** Upload one photo that belongs to the member and to no tournament. */
    public function store(StoreMemberMediaRequest $request, Member $member, MediaStorageService $storage): JsonResponse
    {
        Gate::authorize('view', $member);

        $mediaFile = $storage->store(
            $member,
            $member,
            $request->file('file'),
            $request->user(),
            $request->safe()->only(['caption', 'tag']),
        );

        return response()->json(new MediaFileResource($mediaFile), 201);
    }

    /** Download the selected photos as one ZIP. Every photo in it gets its own audit entry. */
    public function download(DownloadMemberMediaRequest $request, Member $member, MemberMediaLibrary $library, AuditLogger $audit): BinaryFileResponse
    {
        $files = $library->query($member)
            ->whereIn('id', $request->validated('ids'))
            ->get()
            ->filter(fn (MediaFile $file): bool => Storage::disk($file->disk)->exists($file->path));

        abort_if($files->isEmpty(), 404);

        $zipPath = $this->buildZip($files);
        $files->each(fn (MediaFile $file) => $audit->log('downloaded', $file, $file->auditSummary()));

        return response()
            ->download($zipPath, "member-{$member->member_code}-photos.zip", ['Cache-Control' => 'private, no-store'])
            ->deleteFileAfterSend();
    }

    /**
     * @param  Collection<int, MediaFile>  $files
     */
    private function buildZip(Collection $files): string
    {
        $zipPath = (string) tempnam(sys_get_temp_dir(), 'member-media-');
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
