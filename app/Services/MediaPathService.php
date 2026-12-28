<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Coach;
use App\Models\Incharge;
use App\Models\Member;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

/**
 * Builds storage paths for photos: members/{member_code}/{uuid}.{ext}. The folder of a coach or
 * team prabhari has the ID, as their PNO can change.
 *
 * The file name is a UUID, so uploads never overwrite each other.
 */
class MediaPathService
{
    public function buildPath(Member|Coach|Incharge $person, UploadedFile $file): string
    {
        return $this->pathFor($person, $file->guessExtension() ?? 'jpg');
    }

    public function pathFor(Member|Coach|Incharge $person, string $extension): string
    {
        $folder = match (true) {
            $person instanceof Member => "members/{$person->member_code}",
            $person instanceof Coach => "coaches/{$person->id}",
            $person instanceof Incharge => "incharges/{$person->id}",
        };

        return "{$folder}/".Str::uuid().".{$extension}";
    }
}
