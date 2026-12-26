import type { InertiaFormProps } from '@inertiajs/react';
import type { PromotionMode, PromotionRecordBase } from './types';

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

/** The parts of the Inertia form that the field components use. */
export type PromotionFormFields = Pick<
    InertiaFormProps<PromotionFormData>,
    'data' | 'errors' | 'setData' | 'setError'
>;

/** Form values of a saved record, or an empty form. The caller works out the ranks. */
export function initialFormData(
    promotion: PromotionRecordBase | null | undefined,
    ranks: Pick<PromotionFormData, 'from_rank' | 'to_rank'>,
): PromotionFormData {
    return {
        promotion_date: promotion?.promotion_date ?? '',
        ...ranks,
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

/** Request data without the ranks. Fields of the other mode are sent as null. */
export function modeFieldsPayload(
    data: PromotionFormData,
    mode: PromotionMode,
) {
    const isReward = mode === 'reward';
    const promotionValue = (value: string) => (isReward ? null : value || null);
    const rewardValue = (value: string) => (isReward ? value || null : null);

    return {
        promotion_date: promotionValue(data.promotion_date),
        cash_reward_amount: rewardValue(data.cash_reward_amount),
        cash_reward_date: rewardValue(data.cash_reward_date),
        cash_reward_reference: rewardValue(data.cash_reward_reference),
        cash_reward_remarks: rewardValue(data.cash_reward_remarks),
        reason: promotionValue(data.reason),
        remarks: promotionValue(data.remarks),
    };
}

const PROMOTION_FIELDS = [
    'promotion_date',
    'from_rank',
    'to_rank',
    'reason',
    'remarks',
];
const REWARD_FIELDS = [
    'cash_reward_amount',
    'cash_reward_date',
    'cash_reward_reference',
    'cash_reward_remarks',
];

/**
 * For a record that is both a promotion and a reward: leaves out the half that
 * is not being edited, so the server keeps its saved values.
 */
export function withoutOtherMode<T extends object>(
    payload: T,
    mode: PromotionMode,
): Partial<T> {
    const otherFields = mode === 'reward' ? PROMOTION_FIELDS : REWARD_FIELDS;

    return Object.fromEntries(
        Object.entries(payload).filter(([key]) => !otherFields.includes(key)),
    ) as Partial<T>;
}

/** Server errors that no field of the dialog shows, such as those of the evidence. */
export function errorsWithoutField(
    errors: Record<string, string>,
    mode: PromotionMode,
): string[] {
    const fields = mode === 'reward' ? REWARD_FIELDS : PROMOTION_FIELDS;
    const shown = [...fields, 'document'].filter((key) => key !== 'from_rank');
    const messages = Object.entries(errors)
        .filter(([key]) => !shown.includes(key))
        .map(([, message]) => message);

    return [...new Set(messages)];
}
