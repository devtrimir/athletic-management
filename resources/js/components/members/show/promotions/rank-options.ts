import type { ComboboxItem } from '@/components/combobox';
import { ranksAboveCurrent } from '@/components/shared/promotions/ranks-above-current';
import type { OrderedRankOption } from '@/components/shared/promotions/types';

/** Rank code for a stored rank value, or the value itself when no rank matches. */
export function resolveRankCode(
    rankValue: string | null | undefined,
    ranks: OrderedRankOption[],
): string {
    const value = rankValue?.trim();

    if (!value) {
        return '';
    }

    const match = ranks.find(
        (rank) =>
            rank.code === value ||
            rank.name === value ||
            rank.short_name === value,
    );

    return match?.code ?? value;
}

/** All ranks, plus stored values that are no longer in the rank list. */
function rankItems(
    ranks: OrderedRankOption[],
    storedValues: (string | null)[],
): ComboboxItem[] {
    const items = ranks.map((rank) => ({ value: rank.code, label: rank.name }));

    for (const storedValue of storedValues) {
        const value = resolveRankCode(storedValue, ranks);

        if (value && !items.some((item) => item.value === value)) {
            items.unshift({ value, label: value });
        }
    }

    return items;
}

/** Ranks above the current one. The chosen rank always stays in the list. */
export function targetRankItems(
    ranks: OrderedRankOption[],
    memberRank: string | null,
    fromRank: string,
    toRank: string,
): ComboboxItem[] {
    const items = rankItems(ranks, [memberRank, fromRank, toRank]);

    return ranksAboveCurrent(items, ranks, fromRank, toRank);
}
