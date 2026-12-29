<?php

declare(strict_types=1);

namespace App\Support\Teams;

use App\Models\TeamMember;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class LeavingDateCheck
{
    /**
     * Stops when one of the players would leave the team before joining it. Every action that
     * closes team memberships calls this first, so no row can end before it starts.
     *
     * @param  Collection<int, TeamMember>  $memberships
     * @param  string  $field  The form field that shows the message.
     *
     * @throws ValidationException
     */
    public static function ensureNotBeforeJoining(Collection $memberships, string $leavingDate, string $field): void
    {
        $leavingDay = Carbon::parse($leavingDate)->startOfDay();

        // The latest joining date is named, so one correction is enough for all the players.
        $conflict = $memberships
            ->filter(fn (TeamMember $membership): bool => $membership->joined_on?->gt($leavingDay) ?? false)
            ->sortByDesc('joined_on')
            ->first();

        if ($conflict === null) {
            return;
        }

        throw ValidationException::withMessages([
            $field => __(':name joined :team on :date and cannot leave before that day.', [
                'name' => $conflict->member->full_name,
                'team' => $conflict->team->name,
                'date' => $conflict->joined_on->format('d/m/Y'),
            ]),
        ]);
    }
}
