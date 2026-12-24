import { humanizeCode, printValue } from '@/lib/print-values';
import type { PrintPromotion, TierLabels } from './types';

type Translate = (key: string) => string;

export function hasPrintableValue(value: unknown): boolean {
    return value !== null && value !== undefined && value !== '';
}

/**
 * Prefer the admin-configured, locale-specific tournament tier label (from the
 * tiers master) over guessing a translation from the raw tier code.
 */
export function tierLabel(
    tier: TierLabels | null | undefined,
    locale: string,
    t: Translate,
): string | number | null {
    const configured =
        locale === 'en' ? tier?.tier_label_en : tier?.tier_label_hi;

    return configured || printValue(tier?.tier_code, t);
}

export function genderClassLabel(
    value: string | null | undefined,
    t: Translate,
): string | null {
    if (!value) {
        return null;
    }

    const labels: Record<string, string> = {
        F: 'Female',
        M: 'Male',
        MIXED: 'Mixed',
        OPEN: 'Open',
        O: 'O',
    };

    return t(labels[value.toUpperCase()] ?? humanizeCode(value));
}

export function hasPromotionFields(row: PrintPromotion): boolean {
    const hasRankChange = Boolean(
        row.from_rank && row.to_rank && row.from_rank !== row.to_rank,
    );

    return Boolean(
        row.promotion_date || hasRankChange || row.reason || row.remarks,
    );
}

export function hasRewardFields(row: PrintPromotion): boolean {
    return Boolean(
        row.cash_reward_amount ||
        row.cash_reward_date ||
        row.cash_reward_reference ||
        row.cash_reward_remarks,
    );
}
