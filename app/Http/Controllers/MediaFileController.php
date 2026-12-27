<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaFileRequest;
use App\Http\Resources\MediaFileResource;
use App\Models\MediaFile;
use App\Models\Participation;
use App\Services\AuditLogger;
use App\Services\MediaStorageService;
use App\Services\MediaThumbnailService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MediaFileController extends Controller
{
    private const HEADERS = ['Cache-Control' => 'private, no-store', 'X-Content-Type-Options' => 'nosniff'];

    /** List all photos of a participation. */
    public function index(Participation $participation): JsonResponse
    {
        Gate::authorize('view', $participation->member);

        $media = $participation->media()->with(['uploader:id,name', 'mediable.event.tournament'])->latest()->get();

        return response()->json(MediaFileResource::collection($media));
    }

    /** Upload one photo for a participation. */
    public function store(StoreMediaFileRequest $request, Participation $participation, MediaStorageService $storage): JsonResponse
    {
        Gate::authorize('view', $participation->member);

        if ($participation->media()->count() >= StoreMediaFileRequest::MAX_FILES_PER_CONTEXT) {
            return response()->json([
                'message' => __('You can upload at most :max files.', ['max' => StoreMediaFileRequest::MAX_FILES_PER_CONTEXT]),
            ], 422);
        }

        $mediaFile = $storage->store(
            $participation->member,
            $participation,
            $request->file('file'),
            $request->user(),
            $request->safe()->only('caption'),
        );

        return response()->json(new MediaFileResource($mediaFile), 201);
    }

    /** Show a full-size photo inside the application. */
    public function show(Request $request, MediaFile $mediaFile): StreamedResponse
    {
        $this->authorizeDisplay($request, $mediaFile);

        return Storage::disk($mediaFile->disk)->response($mediaFile->path, $mediaFile->original_name, self::HEADERS);
    }

    /** Show the small version of a photo, or the photo itself when it has none. */
    public function thumbnail(Request $request, MediaFile $mediaFile, MediaThumbnailService $thumbnails): StreamedResponse
    {
        $this->authorizeDisplay($request, $mediaFile);

        // Kept by the browser for an hour, so going back to the tab does not load them all again.
        return Storage::disk($mediaFile->disk)->response(
            $thumbnails->pathFor($mediaFile) ?? $mediaFile->path,
            headers: [...self::HEADERS, 'Cache-Control' => 'private, max-age=3600'],
        );
    }

    public function download(MediaFile $mediaFile, AuditLogger $audit): StreamedResponse
    {
        Gate::authorize('view', $mediaFile);
        $this->ensureStored($mediaFile);

        $audit->log('downloaded', $mediaFile, $mediaFile->auditSummary());

        return Storage::disk($mediaFile->disk)->download($mediaFile->path, $mediaFile->original_name, self::HEADERS);
    }

    public function destroy(MediaFile $mediaFile, MediaStorageService $storage): JsonResponse
    {
        Gate::authorize('delete', $mediaFile);

        $storage->delete($mediaFile);

        return response()->json(null, 204);
    }

    /**
     * Browsers say what a request is for. Opening the address in its own tab is refused,
     * so taking a photo out of the application goes through the logged download.
     */
    private function authorizeDisplay(Request $request, MediaFile $mediaFile): void
    {
        Gate::authorize('view', $mediaFile);
        abort_unless($request->header('Sec-Fetch-Dest', 'image') === 'image', 403);
        $this->ensureStored($mediaFile);
    }

    private function ensureStored(MediaFile $mediaFile): void
    {
        abort_unless(Storage::disk($mediaFile->disk)->exists($mediaFile->path), 404);
    }
}
