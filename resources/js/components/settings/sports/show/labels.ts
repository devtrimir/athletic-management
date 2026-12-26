import { participantRange } from '@/lib/events';
import type { SportVariant, WeightCategory } from './types';

/** Numbers of men and women in a mixed team, such as "M 2 / F 2". */
export function mixedCompositionLabel(variant: SportVariant): string {
    const male = participantRange(
        variant.min_male_participants,
        variant.max_male_participants,
    );
    const female = participantRange(
        variant.min_female_participants,
        variant.max_female_participants,
    );

    return male === '—' && female === '—' ? '—' : `M ${male} / F ${female}`;
}

/** Unit of the result with its symbol, such as "Second (s)". */
export function measurementLabel(variant: SportVariant): string {
    if (!variant.measurement_unit) {
        return '—';
    }

    return variant.measurement_symbol
        ? `${variant.measurement_unit} (${variant.measurement_symbol})`
        : variant.measurement_unit;
}

export function weightRangeLabel({
    min_weight: min,
    max_weight: max,
}: WeightCategory): string {
    if (min === null && max === null) {
        return '—';
    }

    return `${min ?? '—'}-${max ?? '—'} kg`;
}
