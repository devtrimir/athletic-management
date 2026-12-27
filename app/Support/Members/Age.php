<?php

declare(strict_types=1);

namespace App\Support\Members;

use Illuminate\Support\Carbon;

/** Age, age group and retirement of an athlete, all from the date of birth. */
class Age
{
    public const RETIREMENT_AGE = 60;

    /** The first age of each group; the last group has no end. */
    private const GROUP_STARTS = [0, 20, 25, 30, 35, 40, 45, 50, 55];

    /** Completed years, or null when the date is missing or in the future. */
    public static function years(?string $dateOfBirth): ?int
    {
        if ($dateOfBirth === null || Carbon::parse($dateOfBirth)->isFuture()) {
            return null;
        }

        return (int) Carbon::parse($dateOfBirth)->diffInYears(today());
    }

    /** The first age of the group, such as 25 for someone of 27. */
    public static function group(?string $dateOfBirth): ?int
    {
        $years = self::years($dateOfBirth);

        if ($years === null) {
            return null;
        }

        return max(array_filter(self::GROUP_STARTS, fn (int $start): bool => $start <= $years));
    }

    /** @return array<int, string> The names of the groups by their first age, such as "25–29". */
    public static function groups(): array
    {
        $names = [];

        foreach (self::GROUP_STARTS as $index => $start) {
            $next = self::GROUP_STARTS[$index + 1] ?? null;
            $names[$start] = match (true) {
                $start === 0 => __('Under :age', ['age' => $next]),
                $next === null => __(':age and over', ['age' => $start]),
                default => $start.'–'.($next - 1),
            };
        }

        return $names;
    }

    /**
     * Government service ends on the last day of the month in which someone
     * turns 60. Who is born on the first of a month turns 60 with the end of
     * the month before, so the day before the birthday decides.
     */
    public static function retirementDate(?string $dateOfBirth): ?string
    {
        if ($dateOfBirth === null) {
            return null;
        }

        return Carbon::parse($dateOfBirth)
            ->subDay()
            ->addYears(self::RETIREMENT_AGE)
            ->endOfMonth()
            ->toDateString();
    }
}
