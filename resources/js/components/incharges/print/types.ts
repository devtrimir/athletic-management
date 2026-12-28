import type { SpecialAchievementsData } from '@/components/shared/special-achievements/types';
import type { StatusEntry } from '@/components/shared/status-history-card';
import type { RankOption } from '@/lib/ranks';
import type { InchargeAchievementsData } from '../show/achievements/types';
import type {
    Incharge,
    InchargeAssignment,
    InchargePromotion,
} from '../show/types';

export type PrintAssignment = InchargeAssignment & {
    removed_at: string | null;
    removal_reason: string | null;
};

export type InchargePrintProps = {
    incharge: Incharge;
    assignments: PrintAssignment[];
    achievements: InchargeAchievementsData;
    specialAchievements: SpecialAchievementsData;
    promotions: InchargePromotion[];
    statusHistory: StatusEntry[];
    ranks: RankOption[];
};

export type SectionKey =
    | 'overview'
    | 'teams'
    | 'achievements'
    | 'specialAchievements'
    | 'promotions'
    | 'status';
