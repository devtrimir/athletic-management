import type { RankOption } from '@/lib/ranks';
import type {
    AchievementsData,
    ParticipationGroup,
    PromotionRow,
} from '../achievements/types';

export type OrderedRankOption = RankOption & { rank_order?: number | null };

/** "reward" records a cash reward without a change of rank. */
export type PromotionMode = 'promotion' | 'reward';

type EvidenceBenefit = {
    benefit_type?: string;
    cash_amount: string | null;
    benefit_date: string | null;
    order_reference: string | null;
    remarks: string | null;
};

export type PromotionEvidence = PromotionRow['evidences'][number] & {
    position?: number | null;
    medal_type?: string | null;
    remarks?: string | null;
    session?: { id: number; name: string } | null;
    tournament?: { id: number; name: string; tier_code: string | null };
    event?: { id: number; name: string; event_type?: string | null };
    event_date?: string | null;
    date_from?: string | null;
    venue?: string | null;
    benefits?: EvidenceBenefit[];
    achievement?: {
        medal_type: string | null;
        position: number | null;
        remarks: string | null;
    };
};

export type PromotionRecord = Omit<PromotionRow, 'evidences'> & {
    evidences: PromotionEvidence[];
};

/** The athlete's own results, used to choose evidence and to describe it. */
export type EvidenceSources = {
    participations: ParticipationGroup[];
    achievements: AchievementsData['achievements'];
};

export type EvidenceRef = Pick<PromotionEvidence, 'type'> & { id: number };

/** One event that can be ticked as evidence. */
export type EvidenceOption = {
    key: string;
    evidences: EvidenceRef[];
    tournamentId: number;
    tournamentName: string;
    tierCode: string | null;
    venue: string | null;
    sessionName: string;
    eventName: string;
    genderClass?: string | null;
    discipline?: string | null;
    eventType?: string | null;
    medalType: string | null;
    position: number | null;
    benefitsSummary: string | null;
};

export type TournamentEvidenceGroup = Pick<
    EvidenceOption,
    'tournamentId' | 'tournamentName' | 'tierCode' | 'venue' | 'sessionName'
> & { events: EvidenceOption[] };

/** What every table row and dialog on the tab needs to know about the athlete. */
export type PromotionsContext = {
    memberId: number;
    memberRank: string | null;
    ranks: OrderedRankOption[];
    promotions: PromotionRecord[];
    sources: EvidenceSources;
    onSaved: () => void;
};
