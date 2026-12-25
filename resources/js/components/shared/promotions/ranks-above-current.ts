import type { ComboboxItem } from '@/components/combobox';
import type { OrderedRankOption } from './types';

/**
 * Leaves only ranks above the current one, plus the chosen rank. When the
 * current rank is not in the rank list, nothing can be compared and all stay.
 */
export function ranksAboveCurrent(
    items: ComboboxItem[],
    ranks: OrderedRankOption[],
    fromRank: string,
    toRank: string,
): ComboboxItem[] {
    const orderByCode = new Map(
        ranks.map((rank, index) => [rank.code, rank.rank_order ?? index]),
    );
    const fromOrder = orderByCode.get(fromRank);

    if (fromOrder === undefined) {
        return items;
    }

    return items.filter(({ value }) => {
        const order = orderByCode.get(value);

        return value === toRank || (order !== undefined && order > fromOrder);
    });
}
