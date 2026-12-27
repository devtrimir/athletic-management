<?php

declare(strict_types=1);

namespace App\Support\ExternalCoaching;

use App\Services\ExternalCoaching\MarkMissingAttendanceService;
use Illuminate\Support\Str;

/** Readable texts for the codes of an attendance record, in the chosen language. */
class AttendanceLabels
{
    /** "outside_radius" -> "Outside venue radius". A code without a text of its own is made readable. */
    public static function code(?string $code): ?string
    {
        if ($code === null) {
            return null;
        }

        $label = __($code);

        return $label !== $code ? $label : __(Str::ucfirst(str_replace('_', ' ', $code)));
    }

    /** "pending" alone reads "Under review", which is not what it means for attendance. */
    public static function reviewStatus(string $status): ?string
    {
        return $status === 'pending' ? __('Pending review') : self::code($status);
    }

    /** The remark of the server as it is, except for records it created itself. */
    public static function flagReason(?string $reason): ?string
    {
        return $reason === MarkMissingAttendanceService::AutoAbsentReason
            ? __('Coach did not submit attendance for the day')
            : $reason;
    }
}
