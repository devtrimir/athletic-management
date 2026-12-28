<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\DownloadMediaRequest;
use App\Http\Requests\StoreTaggedMediaRequest;
use App\Http\Resources\MediaFileResource;
use App\Models\Incharge;
use App\Services\MediaStorageService;
use App\Services\MediaZipService;
use App\Support\MediaLibrary;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class InchargeMediaController extends Controller
{
    /** Upload one photo that belongs to the team prabhari and to no tournament. */
    public function store(StoreTaggedMediaRequest $request, Incharge $incharge, MediaStorageService $storage): JsonResponse
    {
        Gate::authorize('view', $incharge);
        Gate::authorize('uploadMedia', $incharge);

        $mediaFile = $storage->store(
            $incharge,
            $incharge,
            $request->file('file'),
            $request->user(),
            $request->safe()->only(['caption', 'tag']),
        );

        return response()->json(new MediaFileResource($mediaFile), 201);
    }

    /** Download the selected photos as one ZIP. */
    public function download(DownloadMediaRequest $request, Incharge $incharge, MediaLibrary $library, MediaZipService $zip): BinaryFileResponse
    {
        Gate::authorize('view', $incharge);

        return $zip->download($library->query($incharge), $request->validated('ids'), "prabhari-{$incharge->id}-photos.zip");
    }
}
