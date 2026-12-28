<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\DownloadMediaRequest;
use App\Http\Requests\StoreTaggedMediaRequest;
use App\Http\Resources\MediaFileResource;
use App\Models\Coach;
use App\Services\MediaStorageService;
use App\Services\MediaZipService;
use App\Support\MediaLibrary;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class CoachMediaController extends Controller
{
    /** Upload one photo that belongs to the coach and to no tournament. */
    public function store(StoreTaggedMediaRequest $request, Coach $coach, MediaStorageService $storage): JsonResponse
    {
        Gate::authorize('view', $coach);
        Gate::authorize('uploadMedia', $coach);

        $mediaFile = $storage->store(
            $coach,
            $coach,
            $request->file('file'),
            $request->user(),
            $request->safe()->only(['caption', 'tag']),
        );

        return response()->json(new MediaFileResource($mediaFile), 201);
    }

    /** Download the selected photos as one ZIP. */
    public function download(DownloadMediaRequest $request, Coach $coach, MediaLibrary $library, MediaZipService $zip): BinaryFileResponse
    {
        Gate::authorize('view', $coach);

        return $zip->download($library->query($coach), $request->validated('ids'), "coach-{$coach->id}-photos.zip");
    }
}
