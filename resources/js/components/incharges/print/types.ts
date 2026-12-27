import type { SpecialAchievementsData } from '@/components/shared/special-achievements/types';
import type { RankOption } from '@/lib/ranks';
import type { InchargeAchievementsData } from '../show/achievements/types';
import type { Incharge, InchargeAssignment } from '../show/types';

export type PrintAssignment = InchargeAssignment & {
    removed_at: string | null;
    removal_reason: string | null;
};

export type InchargePrintProps = {
    incharge: Incharge;
    assignments: PrintAssignment[];
    achievements: InchargeAchievementsData;
    specialAchievements: SpecialAchievementsData;
    ranks: RankOption[];
};

export type SectionKey =
    | 'overview'
    | 'teams'
    | 'achievements'
    | 'specialAchievements';
