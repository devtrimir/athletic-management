export function medalEmoji(medalType?: string | null): string {
    if (!medalType) {
        return '🏅';
    }

    switch (medalType.toUpperCase()) {
        case 'GOLD':
            return '🥇';
        case 'SILVER':
            return '🥈';
        case 'BRONZE':
            return '🥉';
        default:
            return '🏅';
    }
}

/** Best first. */
export const MEDAL_TYPES = ['GOLD', 'SILVER', 'BRONZE', 'MERIT'] as const;

export type MedalType = (typeof MEDAL_TYPES)[number];
