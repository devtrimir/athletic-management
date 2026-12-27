<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Member;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

/**
 * Builds storage paths for member photos: members/{member_code}/{uuid}.{ext}
 *
 * The file name is a UUID, so uploads never overwrite each other.
 */
class MediaPathService
{
    public function buildPath(Member $member, UploadedFile $file): string
    {
        return $this->pathFor($member, $file->guessExtension() ?? 'jpg');
    }

    public function pathFor(Member $member, string $extension): string
    {
        return "members/{$member->member_code}/".Str::uuid().".{$extension}";
    }
}
