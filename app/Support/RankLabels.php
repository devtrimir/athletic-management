<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\Rank;
use Illuminate\Container\Attributes\Scoped;

/**
 * Finds the rank for a stored value, which can be its code, name or short name.
 * One object for the whole request, so that a list of rows reads the ranks only once.
 */
#[Scoped]
class RankLabels
{
    /** @var array<string, Rank>|null */
    private ?array $ranks = null;

    /** The name of the rank, or the value itself when no rank matches. */
    public function label(?string $value): ?string
    {
        return $this->find($value)->name ?? $value;
    }

    /** Position in the order of ranks; values without a rank come last. */
    public function order(?string $value): int
    {
        return $this->find($value)->rank_order ?? PHP_INT_MAX;
    }

    private function find(?string $value): ?Rank
    {
        $this->ranks ??= $this->load();

        return $this->ranks[$this->key($value)] ?? null;
    }

    /** @return array<string, Rank> */
    private function load(): array
    {
        $ranks = [];

        foreach (Rank::active()->get(['code', 'name', 'short_name', 'rank_order']) as $rank) {
            foreach (array_filter([$rank->code, $rank->name, $rank->short_name]) as $value) {
                $ranks[$this->key($value)] = $rank;
            }
        }

        return $ranks;
    }

    private function key(?string $value): string
    {
        return mb_strtolower(trim((string) $value));
    }
}
