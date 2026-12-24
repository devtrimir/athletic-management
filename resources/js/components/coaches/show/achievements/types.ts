import type { MedalType } from '@/lib/medals';

export type AchievementBenefit = {
    id: number;
    benefit_type: string;
    promoted_from_rank: string | null;
    promoted_to_rank: string | null;
    cash_amount: string | null;
    benefit_date: string | null;
    order_reference: string | null;
    remarks: string | null;
};

export type CoachAchievementPlayer = {
    achievement_id: number;
    participation_id: number;
    member: {
        id: number;
        full_name: string;
        pno: string | null;
        is_coach?: boolean;
        coach_id?: number | null;
    };
    medal_type: MedalType;
    position: number | null;
    participation_position: number | null;
    remarks: string | null;
    benefits: AchievementBenefit[];
};

export type CoachReward = {
    id: number;
    cash_reward_amount: string | null;
    cash_reward_date: string | null;
};

export type CoachPromotionGained = {
    id: number;
    to_rank: string | null;
    promotion_date: string | null;
};

export type MedalCounts = Record<MedalType, number>;

/** Medals won in one event by one team the coach was in charge of. */
export type CoachAchievementGroup = {
    id: string;
    session: { id: number; name: string; is_current: boolean };
    team: { id: number; name: string };
    tournament: {
        id: number;
        name: string;
        tier_code: string | null;
        tier_weight: number | null;
        tier_label_en?: string | null;
        tier_label_hi?: string | null;
        tier_label?: string | null;
        date_from: string | null;
        date_to: string | null;
        venue: string | null;
        sport: { id: number; name: string } | null;
    };
    event: {
        id: number;
        name: string;
        gender_class: string | null;
        discipline: string | null;
        weight_category: string | null;
        event_type?: string | null;
        sport: { id: number; name: string } | null;
    };
    medal_counts: MedalCounts;
    rewards: CoachReward[];
    promotions: CoachPromotionGained[];
    players: CoachAchievementPlayer[];
};

export type CoachAchievementsData = {
    summary: MedalCounts & {
        total_events: number;
        medal_winning_players: number;
    };
    groups: CoachAchievementGroup[];
};
