<?php

declare(strict_types=1);

namespace App\Support\Members;

use Illuminate\Support\Carbon;

/** Joining dates include typing mistakes, such as the year 0021 from 09.06.21. */
class JoiningDate
{
    private const EARLIEST_YEAR = 1950;

    public static function isPossible(string $joiningDate): bool
    {
        $joined = Carbon::parse($joiningDate);

        return $joined->year >= self::EARLIEST_YEAR && ! $joined->isFuture();
    }

    /** Completed years from joining to the given day, or null when a date is missing or cannot be right. */
    public static function yearsOfService(?string $joiningDate, ?string $until): ?int
    {
        if ($joiningDate === null || $until === null || ! self::isPossible($joiningDate)) {
            return null;
        }

        $years = Carbon::parse($joiningDate)->diffInYears(Carbon::parse($until));

        return $years < 0 ? null : (int) $years;
    }
}
