import { MEDAL_TYPES } from '@/lib/medals';
import type { TallyCounts } from './types';

/** Medals that count, so without the display-only ones. */
export function countedMedals(counts: TallyCounts): number {
    return MEDAL_TYPES.reduce((total, medal) => total + counts[medal], 0);
}

/** One row with the sums of every column. */
export function tallyTotals(rows: TallyCounts[]): TallyCounts {
    const totals = { GOLD: 0, SILVER: 0, BRONZE: 0, MERIT: 0, display_only: 0 };

    for (const row of rows) {
        for (const medal of MEDAL_TYPES) {
            totals[medal] += row[medal];
        }

        totals.display_only += row.display_only;
    }

    return totals;
}
