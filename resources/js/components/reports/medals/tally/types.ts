import type { MedalType } from '@/lib/medals';

export type TallyMode = 'tier' | 'team';

/** Medals of "Other" tournaments are only shown, not counted. */
export type TallyCounts = Record<MedalType, number> & { display_only: number };

export type TallyRow = TallyCounts & {
    tier: { code: string; label: string };
};
