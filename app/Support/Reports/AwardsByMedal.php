<?php

declare(strict_types=1);

namespace App\Support\Reports;

use Illuminate\Support\Collection;

/**
 * Puts what an athlete or a coach was given for the same medal together, such as a
 * promotion and a cash award that have their own records.
 *
 * @phpstan-import-type Award from Awards
 * @phpstan-import-type AwardMedal from Awards
 *
 * @phpstan-type MedalAwards array{key: string, medal: AwardMedal|null, promotions: list<Award>, cash: list<Award>, others: list<Award>}
 */
class AwardsByMedal
{
    /**
     * One entry per person and medal, by name. For a coach it is the event the team
     * won medals in. The medals of
     * one promotion or cash award follow each other, so that they can share a cell.
     *
     * @param  Collection<int, covariant Award>  $awards
     * @return Collection<int, covariant MedalAwards>
     */
    public static function group(Collection $awards): Collection
    {
        $entries = [];

        foreach ($awards as $award) {
            // An award without a medal stands alone, with what the same record holds.
            $medals = $award['medals'] === [] ? [null] : $award['medals'];

            foreach ($medals as $medal) {
                $key = $award['profile'].':'.($medal['key'] ?? $award['source']);
                $entries[$key] ??= ['key' => $key, 'medal' => $medal, 'promotions' => [], 'cash' => [], 'others' => []];
                $entries[$key][self::kind($award)][] = $award;
            }
        }

        return collect($entries)->sort(self::compare(...))->values();
    }

    /** @param  MedalAwards  $entry */
    public static function hasBoth(array $entry): bool
    {
        return $entry['promotions'] !== [] && $entry['cash'] !== [];
    }

    /**
     * @param  MedalAwards  $entry
     * @return list<Award>
     */
    public static function awards(array $entry): array
    {
        return [...$entry['promotions'], ...$entry['cash'], ...$entry['others']];
    }

    /**
     * The rows of the table. Usually a medal is one row; a second promotion or
     * cash award for the same medal gets a row of its own. The amount is only in
     * the first row of a cash award, so a sum of the column counts it once.
     *
     * @param  Collection<int, covariant MedalAwards>  $entries
     * @return Collection<int, covariant array<string, mixed>>
     */
    public static function rows(Collection $entries): Collection
    {
        $rows = [];
        $paid = [];

        foreach ($entries as $entry) {
            $rowCount = max(1, count($entry['promotions']), count($entry['cash']));

            for ($index = 0; $index < $rowCount; $index++) {
                $cash = $entry['cash'][$index] ?? null;
                $rows[] = self::row(
                    $entry,
                    $entry['promotions'][$index] ?? null,
                    $cash,
                    others: $index === 0 ? $entry['others'] : [],
                    isPaid: isset($paid[$cash['key'] ?? '']),
                    rowKey: "{$entry['key']}:{$index}",
                );

                if ($cash !== null) {
                    $paid[$cash['key']] = true;
                }
            }
        }

        return collect($rows);
    }

    /**
     * @param  MedalAwards  $entry
     * @param  Award|null  $promotion
     * @param  Award|null  $cash
     * @param  list<Award>  $others
     * @return array<string, mixed>
     */
    private static function row(array $entry, ?array $promotion, ?array $cash, array $others, bool $isPaid, string $rowKey): array
    {
        $person = self::awards($entry)[0];
        $given = array_column(array_filter([$promotion, $cash, ...$others]), 'type');

        return [
            'role' => $person['role'],
            'id' => $person['id'],
            'name' => $person['name'],
            'pno' => $person['pno'],
            'posting' => $person['posting'],
            'current_rank' => $person['current_rank'],
            'medal' => $entry['medal'],
            'medal_type' => $entry['medal']['medal_type'] ?? null,
            'given' => implode(' + ', array_map(__(...), array_unique($given))),
            'promotion' => $promotion,
            'cash' => $cash,
            'amount' => $isPaid ? null : ($cash['amount'] ?? null),
            'shared' => [
                'person' => $person['profile'],
                'medal' => $entry['key'],
                // Empty cells are not merged: they do not belong together.
                'promotion' => $promotion['key'] ?? $rowKey,
                'cash' => $cash['key'] ?? $rowKey,
            ],
        ];
    }

    /**
     * @param  Award  $award
     * @return 'promotions'|'cash'|'others'
     */
    private static function kind(array $award): string
    {
        return match (true) {
            in_array($award['type'], Awards::PROMOTIONS, true) => 'promotions',
            $award['type'] === Awards::CASH_AWARD => 'cash',
            default => 'others',
        };
    }

    /**
     * By person, then the newest promotion and the newest cash award first.
     *
     * @param  MedalAwards  $a
     * @param  MedalAwards  $b
     */
    private static function compare(array $a, array $b): int
    {
        [$personA, $personB] = [self::awards($a)[0], self::awards($b)[0]];

        return strcmp($personA['name'], $personB['name'])
            ?: $personA['profile'] <=> $personB['profile']
            ?: self::newestFirst($a['promotions'], $b['promotions'])
            ?: self::newestFirst($a['cash'], $b['cash'])
            ?: ($b['medal']['date'] ?? '') <=> ($a['medal']['date'] ?? '');
    }

    /**
     * The key keeps the medals of one award together when dates are equal.
     *
     * @param  list<Award>  $a
     * @param  list<Award>  $b
     */
    private static function newestFirst(array $a, array $b): int
    {
        return [$b[0]['date'] ?? '', $b[0]['key'] ?? ''] <=> [$a[0]['date'] ?? '', $a[0]['key'] ?? ''];
    }
}
