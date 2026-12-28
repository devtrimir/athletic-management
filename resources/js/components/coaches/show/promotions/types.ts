import type { PromotionRecordBase } from '@/components/shared/promotions/types';

type CoachedEvent = {
    id: number;
    name: string;
    gender_class?: string | null;
    discipline?: string | null;
    weight_category?: string | null;
    event_type?: string | null;
};

export type CoachPromotionEvidence = {
    id: number;
    session_id: number;
    tournament_id: number;
    event_id: number | null;
    team_id: number | null;
    achievement_id: number | null;
    session?: { id: number; name: string } | null;
    tournament?: {
        id: number;
        name: string;
        tier_code?: string | null;
        tier?: { id: number; code: string } | null;
        date_from?: string | null;
        date_to?: string | null;
        venue?: string | null;
    } | null;
    event?: CoachedEvent | null;
    team?: { id: number; name: string } | null;
    achievement?: {
        id: number;
        medal_type: string;
        position?: number | null;
    } | null;
    medal_counts?: Record<string, number>;
};

export type CoachPromotion = PromotionRecordBase & {
    recorded_by_name?: string | null;
    recorder?: { id: number; name: string } | null;
    /** Left out for team in-charges, whose records need no evidence. */
    evidences?: CoachPromotionEvidence[];
};

type CoachedEventOption = {
    id: string;
    session_id: number;
    tournament_id: number;
    event_id: number;
    team_id: number;
    event: CoachedEvent;
    team: { id: number; name: string };
    medal_counts: Record<string, number>;
    players?: {
        member: { id: number; full_name: string; pno?: string };
        medal_type?: string;
        position?: number;
    }[];
    used_in_promotion?: boolean;
    used_promotion_id?: number | null;
    used_in_reward?: boolean;
    used_reward_id?: number | null;
};

type CoachedTournamentOption = {
    id: string;
    session_id: number;
    tournament_id: number;
    team_id: number;
    tournament: {
        id: number;
        name: string;
        tier_code?: string | null;
        tier_weight?: number;
        date_from?: string | null;
        date_to?: string | null;
        venue?: string | null;
    };
    team: { id: number; name: string };
    event_count: number;
    player_count: number;
    events?: CoachedEventOption[];
};

/** Events of the coach's teams in one session, offered as evidence. */
export type CoachedSessionOption = {
    session: { id: number; name: string; is_current?: boolean };
    tournaments: CoachedTournamentOption[];
};

/** One event that can be ticked as evidence. */
export type EvidenceOption = {
    key: string;
    sessionId: number;
    sessionName: string;
    tournamentId: number;
    tournamentName: string;
    tierCode?: string | null;
    teamId: number;
    teamName: string;
    eventName: string;
    eventType?: string | null;
    medalCounts: Record<string, number>;
    playerNames: string[];
    /** Record that already uses this event, for each kind of record. */
    usedBy: {
        promotion: UsedEvidence;
        reward: UsedEvidence;
    };
};

export type UsedEvidence = { isUsed: boolean; recordId?: number | null };

/** The coach or team in-charge whose promotions are shown. */
export type PromotionPerson = {
    full_name?: string;
    rank: string | null;
    /** Explains the promotion dialog. */
    promotionDescription: string;
    urls: {
        store: string;
        update: (promotionId: number) => string;
        destroy: (promotionId: number) => string;
    };
};
