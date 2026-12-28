import type { EventRecord } from '@/components/events/show/types';
import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';

export type ParticipationEntry = {
    id: number;
    position: number | null;
    remarks?: string | null;
    media_files_count: number;
    tournament: {
        id: number;
        name: string;
        tier_code: string | null;
        tier_weight: number | null;
        date_from: string | null;
        date_to: string | null;
        venue: string | null;
        session_id: number | null;
        sport: { id: number; name: string } | null;
    };
    event: {
        id: number;
        name: string;
        event_type?: 'individual' | 'team' | string | null;
        gender_class: string;
        discipline: string | null;
        weight_category: string | null;
        sport: { id: number; name: string } | null;
    };
    team: { id: number; name: string } | null;
    achievement: {
        id: number;
        medal_type: string;
        position: number | null;
        remarks: string | null;
        benefits?: AchievementBenefitRow[];
    } | null;
    event_record: EventRecord | null;
};

export type ParticipationGroup = {
    session: { id: number; name: string; is_current?: boolean };
    participations: ParticipationEntry[];
};

export type AchievementBenefitRow = {
    id: number;
    benefit_type: string;
    promoted_from_rank: string | null;
    promoted_to_rank: string | null;
    cash_amount: string | null;
    benefit_date: string | null;
    order_reference: string | null;
    remarks: string | null;
};

export type PromotionRow = {
    id: number;
    record_type: 'promotion' | 'reward' | 'promotion_reward';
    promotion_date: string | null;
    from_rank: string | null;
    to_rank: string;
    cash_reward_amount?: string | null;
    cash_reward_date?: string | null;
    cash_reward_reference?: string | null;
    cash_reward_remarks?: string | null;
    reason: string | null;
    remarks: string | null;
    recorded_by_name: string | null;
    document: ConfidentialDocument | null;
    evidences: {
        id: number;
        type: 'achievement' | 'participation';
        evidence_id: number;
    }[];
};

export type AchievementPreviewTarget =
    | {
          kind: 'tournament';
          tournament: ParticipationEntry['tournament'];
          session: ParticipationGroup['session'];
      }
    | {
          kind: 'event';
          tournament: ParticipationEntry['tournament'];
          event: ParticipationEntry['event'];
          session: ParticipationGroup['session'];
      };

export type AchievementsData = {
    summary: { GOLD: number; SILVER: number; BRONZE: number; MERIT: number };
    achievements: Array<{
        id: number;
        medal_type: string;
        position: number | null;
        remarks: string | null;
        session: { id: number; name: string };
        tournament: {
            id: number;
            name: string;
            tier_code: string | null;
            tier_weight: number | null;
            venue: string | null;
            date_from: string | null;
            date_to: string | null;
            sport: { id: number; name: string } | null;
        };
        event: {
            id: number;
            name: string;
            event_type?: string | null;
            gender_class?: string | null;
            discipline?: string | null;
        };
        benefits: AchievementBenefitRow[];
    }>;
};

export type AchievementFilters = {
    dateFrom: string;
    dateTo: string;
    search: string;
    session: 'all' | 'current' | string;
    medal: 'all' | 'GOLD' | 'SILVER' | 'BRONZE' | 'MERIT' | 'none';
    tier: string;
    eventClass: string;
    benefit: 'all' | 'benefit' | 'promotion';
};

export type AchievementRow = {
    session: ParticipationGroup['session'];
    participation: ParticipationEntry;
};

export type AchievementTierGroup = {
    tier: string;
    tierWeight: number;
    rows: AchievementRow[];
};

/** Record named in the page URL, for example when opened from a report. */
export type HighlightedAchievement = {
    achievementId: number | null;
    eventId: number | null;
    participationId: number | null;
};
