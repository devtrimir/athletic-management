export type NamedOption = { id: number; name: string };
export type TierOption = { id: number; label_hi: string };

/** Turns tournament tiers into filter options. */
export function tierOptions(tiers: TierOption[]) {
    return tiers.map((tier) => ({
        value: String(tier.id),
        label: tier.label_hi,
    }));
}
