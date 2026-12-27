import { useState } from 'react';
import type { OrderedRankOption } from './types';

/** Adds a newly created rank in rank order, then by name. */
function addRank(
    ranks: OrderedRankOption[],
    newRank: OrderedRankOption,
): OrderedRankOption[] {
    if (ranks.some((rank) => rank.code === newRank.code)) {
        return ranks;
    }

    return [...ranks, newRank].sort((left, right) => {
        const leftOrder = left.rank_order ?? Number.MAX_SAFE_INTEGER;
        const rightOrder = right.rank_order ?? Number.MAX_SAFE_INTEGER;

        return leftOrder - rightOrder || left.name.localeCompare(right.name);
    });
}

/** The ranks from the server, plus those created since the page was loaded. */
export function useRankList(serverRanks: OrderedRankOption[]) {
    const [createdRanks, setCreatedRanks] = useState<OrderedRankOption[]>([]);
    let ranks = serverRanks;

    for (const rank of createdRanks) {
        ranks = addRank(ranks, rank);
    }

    return {
        ranks,
        addCreatedRank: (rank: OrderedRankOption): void =>
            setCreatedRanks((current) => [...current, rank]),
    };
}
