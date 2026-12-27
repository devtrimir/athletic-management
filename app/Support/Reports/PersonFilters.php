<?php

declare(strict_types=1);

namespace App\Support\Reports;

use Illuminate\Database\Query\Builder;

/** The filters that athletes and coaches have in common, and the search for a person. */
class PersonFilters
{
    /**
     * @param  array<string, mixed>  $filters  Only `sport_id`, `member_name` and `pno` are used.
     * @param  string  $people  Table alias of the people.
     * @param  string  $sports  Table with the sports of a person, such as `member_sport`.
     * @param  string  $personKey  The column of that table with the id of the person.
     */
    public static function apply(Builder $query, array $filters, string $people, string $sports, string $personKey): Builder
    {
        return $query
            ->when($filters['sport_id'] ?? null, fn (Builder $query, int $sportId): Builder => $query->whereExists(
                fn (Builder $query): Builder => $query
                    ->selectRaw('1')
                    ->from($sports)
                    ->whereColumn("{$sports}.{$personKey}", "{$people}.id")
                    ->where("{$sports}.sport_id", $sportId)
            ))
            ->when($filters['member_name'] ?? null, fn (Builder $query, string $text): Builder => self::search($query, $text, $people))
            ->when($filters['pno'] ?? null, fn (Builder $query, string $pno): Builder => $query->whereLike("{$people}.pno", "%{$pno}%"));
    }

    /**
     * Keeps the people whose name or PNO contains the text, as in the list of
     * athletes: the name of an athlete is found in Hindi and in Latin letters.
     */
    public static function search(Builder $query, string $text, string $people): Builder
    {
        // Only athletes (table alias `m`) have their name in Latin letters too.
        $columns = $people === 'm' ? ['full_name', 'full_name_normalized', 'pno'] : ['full_name', 'pno'];

        return $query->where(function (Builder $query) use ($columns, $people, $text): void {
            foreach ($columns as $column) {
                $query->orWhereLike("{$people}.{$column}", "%{$text}%");
            }
        });
    }
}
