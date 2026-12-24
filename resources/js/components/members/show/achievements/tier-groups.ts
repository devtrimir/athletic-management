import { promotionsFor } from './achievement-groups';
import type { PromotionLookup } from './achievement-groups';
import type {
    AchievementTierGroup,
    ParticipationGroup,
    PromotionRow,
} from './types';

type TierOrder = Pick<AchievementTierGroup, 'tier' | 'tierWeight'>;

/** Known tiers from highest to lowest; AIPSC and APSC rank equally. */
const TIER_ORDER = new Map<string, number>([
    ['INTERNATIONAL', 1],
    ['NATIONAL', 2],
    ['AIPSC', 3],
    ['APSC', 3],
    ['STATE', 4],
    ['ZONAL', 5],
]);

/** Known tiers first, then unknown ones by weight and name, "Other" last. */
export function compareTiers(a: TierOrder, b: TierOrder): number {
    const aTier = a.tier.toUpperCase();
    const bTier = b.tier.toUpperCase();

    if (aTier !== bTier && (aTier === 'OTHER' || bTier === 'OTHER')) {
        return aTier === 'OTHER' ? 1 : -1;
    }

    const aOrder = TIER_ORDER.get(aTier);
    const bOrder = TIER_ORDER.get(bTier);

    if (aOrder !== undefined || bOrder !== undefined) {
        const last = TIER_ORDER.size + 1;

        return (aOrder ?? last) - (bOrder ?? last);
    }

    return b.tierWeight - a.tierWeight || a.tier.localeCompare(b.tier);
}

export function groupByTier(
    groups: ParticipationGroup[],
    t: (key: string) => string,
): AchievementTierGroup[] {
    const tiers = new Map<string, AchievementTierGroup>();

    for (const { session, participations } of groups) {
        for (const participation of participations) {
            const tier = participation.tournament.tier_code ?? t('Unknown');
            const weight = participation.tournament.tier_weight ?? 0;
            const group = tiers.get(tier) ?? { tier, tierWeight: 0, rows: [] };

            group.rows.push({ session, participation });
            group.tierWeight = Math.max(group.tierWeight, weight);
            tiers.set(tier, group);
        }
    }

    return Array.from(tiers.values()).sort(compareTiers);
}

/**
 * A single reward or promotion can cite several achievements as evidence.
 * Attribute it to only the first row (in display order) so its cash amount is
 * never double-counted. Keyed by participation id.
 */
export function assignPromotionsOnce(
    tierGroups: AchievementTierGroup[],
    lookup: PromotionLookup,
): Map<number, PromotionRow[]> {
    const assignedIds = new Set<number>();
    const promotionsByRow = new Map<number, PromotionRow[]>();

    for (const { rows } of tierGroups) {
        for (const { participation } of rows) {
            const unassigned = promotionsFor(participation, lookup).filter(
                (promotion) => !assignedIds.has(promotion.id),
            );

            unassigned.forEach((promotion) => assignedIds.add(promotion.id));
            promotionsByRow.set(participation.id, unassigned);
        }
    }

    return promotionsByRow;
}
