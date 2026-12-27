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

/** Colour of each medal in a chart. */
export const MEDAL_COLORS: Record<MedalType, string> = {
    GOLD: '#f59e0b',
    SILVER: '#94a3b8',
    BRONZE: '#b45309',
    MERIT: '#3b82f6',
};

/** The position that belongs to a medal. A merit medal has none of its own. */
export const MEDAL_POSITIONS: Record<string, string | undefined> = {
    GOLD: '1',
    SILVER: '2',
    BRONZE: '3',
};
