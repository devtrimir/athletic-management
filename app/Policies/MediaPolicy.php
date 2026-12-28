<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Coach;
use App\Models\Incharge;
use App\Models\MediaFile;
use App\Models\User;

/** Photos of a coach or team prabhari follow the permissions of that person, all others those of members. */
class MediaPolicy
{
    public function upload(User $user): bool
    {
        return $user->can('media.upload');
    }

    public function view(User $user, MediaFile $mediaFile): bool
    {
        return match ($mediaFile->mediable_type) {
            Coach::class, Incharge::class => $user->can('view', $mediaFile->mediable),
            default => $user->can('members.view'),
        };
    }

    public function delete(User $user, MediaFile $mediaFile): bool
    {
        return match ($mediaFile->mediable_type) {
            Coach::class, Incharge::class => $user->can('deleteMedia', $mediaFile->mediable),
            default => $user->can('media.delete'),
        };
    }
}
