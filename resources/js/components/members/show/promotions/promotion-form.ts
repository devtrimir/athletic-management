import { resolveRankCode } from './rank-options';
import type {
    EvidenceRef,
    OrderedRankOption,
    PromotionMode,
    PromotionRecord,
} from './types';

export type PromotionFormData = {
    promotion_date: string;
    from_rank: string;
    to_rank: string;
    cash_reward_amount: string;
    cash_reward_date: string;
    cash_reward_reference: string;
    cash_reward_remarks: string;
    reason: string;
    remarks: string;
};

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

    return {
        promotion_date: promotion?.promotion_date ?? '',
        from_rank: resolveRankCode(fromRank, ranks),
        to_rank: resolveRankCode(toRank, ranks),
        cash_reward_amount: promotion?.cash_reward_amount ?? '',
        cash_reward_date: promotion?.cash_reward_date ?? '',
        cash_reward_reference: promotion?.cash_reward_reference ?? '',
        cash_reward_remarks: promotion?.cash_reward_remarks ?? '',
        reason: promotion?.reason ?? '',
        remarks: promotion?.remarks ?? '',
    };
}

export function promotionFormErrors(
    data: PromotionFormData,
    mode: PromotionMode,
    t: (key: string) => string,
): Partial<Record<keyof PromotionFormData, string>> {
    const errors: Partial<Record<keyof PromotionFormData, string>> = {};

    if (mode === 'promotion') {
        if (!data.promotion_date.trim()) {
            errors.promotion_date = t('The promotion date is required.');
        }

        if (!data.to_rank.trim()) {
            errors.to_rank = t('The target rank is required.');
        }

        return errors;
    }

    if (!data.cash_reward_amount || Number(data.cash_reward_amount) <= 0) {
        errors.cash_reward_amount = t('The cash reward amount is required.');
    }

    if (!data.cash_reward_date.trim()) {
        errors.cash_reward_date = t('The cash reward date is required.');
    }

    if (!data.cash_reward_reference.trim()) {
        errors.cash_reward_reference = t(
            'The cash reward reference is required.',
        );
    }

    return errors;
}

/** Request data. Fields that do not belong to the chosen mode are sent as null. */
export function promotionPayload(
    data: PromotionFormData,
    mode: PromotionMode,
    memberRank: string | null,
    evidences: EvidenceRef[],
    document: File | null,
) {
    const isReward = mode === 'reward';
    const rewardRank = data.from_rank || memberRank || null;
    const promotionValue = (value: string) => (isReward ? null : value || null);
    const rewardValue = (value: string) => (isReward ? value || null : null);

    return {
        promotion_date: promotionValue(data.promotion_date),
        cash_reward_only: isReward,
        from_rank: isReward ? rewardRank : data.from_rank || null,
        to_rank: isReward ? rewardRank : data.to_rank || null,
        cash_reward_amount: rewardValue(data.cash_reward_amount),
        cash_reward_date: rewardValue(data.cash_reward_date),
        cash_reward_reference: rewardValue(data.cash_reward_reference),
        cash_reward_remarks: rewardValue(data.cash_reward_remarks),
        reason: promotionValue(data.reason),
        remarks: promotionValue(data.remarks),
        evidences,
        document,
    };
}
