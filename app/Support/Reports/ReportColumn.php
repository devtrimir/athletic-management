<?php

declare(strict_types=1);

namespace App\Support\Reports;

use Closure;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Gate;

/** One column of a report, with the way to read its value from a row. */
final readonly class ReportColumn
{
    /** The value opens the profile of the athlete, or of the coach when the `role` of the row says so. */
    public const PROFILE = 'profile';

    /** The value is the path of a photo, which only the page can show. */
    public const PHOTO = 'photo';

    /** The value is the address of the edit page, which only the page can show. */
    public const EDIT = 'edit';

    /** The value names a mistake in the record. */
    public const WARNING = 'warning';

    /** The value is a number of athletes, whose names can be opened. */
    public const ATHLETES = 'athletes';

    /** The value is a number of results of an athlete, which can be opened. */
    public const RESULTS = 'results';

    /** The value is the name of a medal, which is shown in its colour. */
    public const MEDAL = 'medal';

    /** The value is a sum of money. It stays a number, so Excel can add it up. */
    public const AMOUNT = 'amount';

    /**
     * @param  string  $label  In the language of the user.
     * @param  string|null  $path  Place of the value in the row, such as `member.pno`; the key when left out.
     * @param  string|null  $group  Heading in the column picker.
     * @param  string  $memberIdPath  Place of the id of the athlete or coach, for a PROFILE column.
     * @param  string|null  $permission  Needed besides `reports.view`, such as for a phone number.
     * @param  string|null  $sharedBy  Neighbouring rows with the same `shared` value of this name have one cell together.
     * @param  (Closure(mixed): mixed)|null  $format  Turns the stored value into text, such as a code into its name.
     */
    public function __construct(
        public string $key,
        public string $label,
        private ?string $path = null,
        public ?string $group = null,
        public bool $required = false,
        public bool $hiddenByDefault = false,
        public ?string $type = null,
        public string $memberIdPath = 'member.id',
        private ?string $permission = null,
        public ?string $sharedBy = null,
        private ?Closure $format = null,
    ) {}

    public function isAllowed(): bool
    {
        return $this->permission === null || Gate::allows($this->permission);
    }

    /** A photo or a button has no use on paper or in Excel. */
    public function isOnlyForPage(): bool
    {
        return in_array($this->type, [self::PHOTO, self::EDIT], true);
    }

    /** @return array<string, mixed> The column as the page needs it. */
    public function forPage(): array
    {
        return [
            'key' => $this->key,
            'label' => $this->label,
            'group' => $this->group,
            'required' => $this->required,
            'hiddenByDefault' => $this->hiddenByDefault,
            'type' => $this->type,
            'shared' => $this->sharedBy !== null,
        ];
    }

    /** @param  array<string, mixed>  $row */
    public function value(array $row): string|int|float|null
    {
        $value = data_get($row, $this->path ?? $this->key);

        if (is_array($value)) {
            return implode(', ', array_filter($value)) ?: null;
        }

        if ($value === null || $value === '') {
            return null;
        }

        return $this->format === null ? $value : ($this->format)($value);
    }

    /** @return list<self> */
    public static function medals(?string $type = null): array
    {
        return array_map(
            fn (string $medal): self => new self($medal, __($medal), type: $type),
            ['GOLD', 'SILVER', 'BRONZE', 'MERIT'],
        );
    }

    /** The name of a code, such as RESIGNED. */
    public static function codeName(string $code): string
    {
        return __($code);
    }

    /** A date as the pages of the app show it. */
    public static function dateText(string $date): string
    {
        return Carbon::parse($date)->format('d/m/Y');
    }

    /** The day, or the first and the last day. A side that is open is shown as "…". */
    public static function dateRangeText(?string $from, ?string $to): ?string
    {
        if ($from === null && $to === null) {
            return null;
        }

        if ($from !== null && $from === $to) {
            return self::dateText($from);
        }

        $day = fn (?string $date): string => $date === null ? '…' : self::dateText($date);

        return $day($from).' – '.$day($to);
    }
}
