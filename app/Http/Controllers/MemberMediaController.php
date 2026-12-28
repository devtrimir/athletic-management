<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\DownloadMediaRequest;
use App\Http\Requests\StoreTaggedMediaRequest;
use App\Http\Resources\MediaFileResource;
use App\Models\MediaFile;
use App\Models\Member;
use App\Services\MediaStorageService;
use App\Services\MediaZipService;
use App\Support\MediaLibrary;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class MemberMediaController extends Controller
{
    /** Upload one photo that belongs to the member and to no tournament. */
    public function store(StoreTaggedMediaRequest $request, Member $member, MediaStorageService $storage): JsonResponse
    {
        Gate::authorize('view', $member);
        Gate::authorize('upload', MediaFile::class);

        $mediaFile = $storage->store(
            $member,
            $member,
            $request->file('file'),
            $request->user(),
            $request->safe()->only(['caption', 'tag']),
        );

        return response()->json(new MediaFileResource($mediaFile), 201);
    }

    /** Download the selected photos as one ZIP. */
    public function download(DownloadMediaRequest $request, Member $member, MediaLibrary $library, MediaZipService $zip): BinaryFileResponse
    {
        Gate::authorize('view', $member);

        return $zip->download($library->query($member), $request->validated('ids'), "member-{$member->member_code}-photos.zip");
    }
}
