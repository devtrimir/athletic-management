import { compareTiers } from '@/components/members/show/achievements/tier-groups';
import type { PrintAchievement } from './types';

type PrintTierGroup = {
    tier: string;
    tierWeight: number;
    rows: PrintAchievement[];
};

/** Achievements by tier from highest to lowest, with the latest tournament first in each. */
export function groupAchievements(
    achievements: PrintAchievement[],
): PrintTierGroup[] {
    const groups = new Map<string, PrintTierGroup>();
    const latestFirst = [...achievements].sort((first, second) =>
        (second.tournament.date_from ?? '').localeCompare(
            first.tournament.date_from ?? '',
        ),
    );

    for (const achievement of latestFirst) {
        const tier = achievement.tournament.tier_code?.trim()
            ? achievement.tournament.tier_code
            : 'OTHER';
        // The print orders unknown tiers by name only, so no weight is set.
        const group = groups.get(tier) ?? { tier, tierWeight: 0, rows: [] };

        group.rows.push(achievement);
        groups.set(tier, group);
    }

    return Array.from(groups.values()).sort(compareTiers);
}
