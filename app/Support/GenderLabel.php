<?php

declare(strict_types=1);

namespace App\Support;

class GenderLabel
{
    /**
     * Translate a stored gender code (M / F / O) into the active app language.
     */
    public static function for(?string $code): string
    {
        return match ($code) {
            'M' => __('Male'),
            'F' => __('Female'),
            'O' => __('Other gender'),
            default => $code ?? '',
        };
    }

    /** Who an event is for: men, women, both together or anyone. */
    public static function forEvent(string $genderClass): string
    {
        return match ($genderClass) {
            'M' => __('Men'),
            'F' => __('Women'),
            'MIXED' => __('Mixed'),
            'OPEN' => __('Open'),
            default => $genderClass,
        };
    }
}
