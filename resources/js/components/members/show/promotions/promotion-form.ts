import {
    initialFormData,
    modeFieldsPayload,
} from '@/components/shared/promotions/promotion-form';
import type { PromotionFormData } from '@/components/shared/promotions/promotion-form';
import type {
    OrderedRankOption,
    PromotionMode,
} from '@/components/shared/promotions/types';
import { resolveRankCode } from './rank-options';
import type { EvidenceRef, PromotionRecord } from './types';

export function initialPromotionForm(
    promotion: PromotionRecord | undefined,
    memberRank: string | null,
    ranks: OrderedRankOption[],
    mode: PromotionMode,
): PromotionFormData {
    const fromRank = promotion?.from_rank || memberRank;
    // A cash reward does not change the rank, so it starts from the current one.
    const toRank =
        mode === 'reward' ? promotion?.to_rank || fromRank : promotion?.to_rank;

    return initialFormData(promotion, {
        from_rank: resolveRankCode(fromRank, ranks),
        to_rank: resolveRankCode(toRank, ranks),
    });
}

export function promotionPayload(
    data: PromotionFormData,
    mode: PromotionMode,
    memberRank: string | null,
    evidences: EvidenceRef[],
    document: File | null,
) {
    const isReward = mode === 'reward';
    const rewardRank = data.from_rank || memberRank || null;

    return {
        ...modeFieldsPayload(data, mode),
        cash_reward_only: isReward,
        from_rank: isReward ? rewardRank : data.from_rank || null,
        to_rank: isReward ? rewardRank : data.to_rank || null,
        evidences,
        document,
    };
}
