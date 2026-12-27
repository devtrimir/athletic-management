import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';
import type { RankOption } from '@/lib/ranks';

export type OrderedRankOption = RankOption & { rank_order?: number | null };

/** "reward" records a cash reward without a change of rank. */
export type PromotionMode = 'promotion' | 'reward';

/** What a member's and a coach's promotion or cash reward have in common. */
export type PromotionRecordBase = {
    id: number;
    record_type: 'promotion' | 'reward' | 'promotion_reward';
    promotion_date: string | null;
    from_rank: string | null;
    to_rank: string | null;
    cash_reward_amount?: string | null;
    cash_reward_date?: string | null;
    cash_reward_reference?: string | null;
    cash_reward_remarks?: string | null;
    reason: string | null;
    remarks: string | null;
    document: ConfidentialDocument | null;
};
