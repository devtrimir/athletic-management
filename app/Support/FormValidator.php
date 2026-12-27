<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Illuminate\Validation\Validator;

/**
 * Laravel's validator, with limits and names that suit the forms of this app.
 */
class FormValidator extends Validator
{
    /** Years outside this range are typing mistakes, such as 0021 for 2021. */
    private const YEARS = [1900, 2100];

    /**
     * @param  string  $attribute
     * @param  mixed  $value
     */
    public function validateDate($attribute, $value): bool
    {
        if (! parent::validateDate($attribute, $value)) {
            return false;
        }

        $year = Carbon::parse($value)->year;

        return $year >= self::YEARS[0] && $year <= self::YEARS[1];
    }

    /**
     * Names a row of a list after its field, so "participants.0.medal_type" reads "medal type".
     *
     * @param  string  $attribute
     */
    public function getDisplayableAttribute($attribute): string
    {
        $name = parent::getDisplayableAttribute($attribute);

        if ($name === $attribute && str_contains($attribute, '.')) {
            $name = parent::getDisplayableAttribute($this->fieldOfRow($attribute));
        }

        return (string) preg_replace('/(?<=\w) ids?$/', '', $name);
    }

    private function fieldOfRow(string $attribute): string
    {
        $segments = array_filter(
            explode('.', $attribute),
            fn (string $segment): bool => ! is_numeric($segment),
        );

        return (string) end($segments);
    }

    /**
     * Shows the limit of a date rule as people write it. All four before and after rules use this.
     *
     * @param  string  $message
     * @param  string  $attribute
     * @param  string  $rule
     * @param  array<int, string>  $parameters
     */
    protected function replaceBefore($message, $attribute, $rule, $parameters): string
    {
        $limit = $parameters[0];

        if (in_array($limit, ['today', 'tomorrow', 'now'], true)) {
            return str_replace(':date', __($limit), $message);
        }

        if (Str::isMatch('/^\d{4}-\d{2}-\d{2}/', $limit)) {
            return str_replace(':date', Carbon::parse($limit)->format('d/m/Y'), $message);
        }

        return parent::replaceBefore($message, $attribute, $rule, $parameters);
    }
}
