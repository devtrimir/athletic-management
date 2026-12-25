import type { RankOption } from '@/lib/ranks';

export type AchievementRow = {
    member: {
        id: number;
        pno: string | null;
        full_name: string;
        rank: string | null;
        photo_path: string | null;
    };
    tournament: {
        id: number;
        name: string;
        date_from: string | null;
        tier_label_hi: string | null;
        sport_name: string | null;
    };
    event: { id: number; name: string; discipline: string | null };
    session: { name: string };
    medal_type: string;
};

export type AchievementHistoryData = {
    data: AchievementRow[];
    ranks: RankOption[];
};
