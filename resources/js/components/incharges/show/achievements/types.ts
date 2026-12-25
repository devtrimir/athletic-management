import type { RecordedAchievement } from '@/components/shared/achievements/recorded/types';

export type InchargeAchievement = RecordedAchievement & {
    sport_discipline: string | null;
    discipline: string | null;
    weight_category: string | null;
    gender_class: string | null;
};

export type InchargeAchievementsData = {
    summary: { total: number };
    records: InchargeAchievement[];
};

/** Choices of the achievement form that come from the settings. */
export type InchargeAchievementOptions = {
    sports: { id: number; name: string; category?: string | null }[];
    levels: string[];
};
