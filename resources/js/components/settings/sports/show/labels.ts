import { participantRange } from '@/lib/events';
import type { SportVariant, WeightCategory } from './types';

/** Id of an event on the page; the event search jumps to it. */
export function eventAnchor(eventId: number): string {
    return `event-${eventId}`;
}

/** Numbers of men and women in a mixed team, such as "M 2 / F 2". */
export function mixedCompositionLabel(
    variant: SportVariant,
    t: (key: string) => string,
): string {
    const male = participantRange(
        variant.min_male_participants,
        variant.max_male_participants,
    );
    const female = participantRange(
        variant.min_female_participants,
        variant.max_female_participants,
    );

    return male === '—' && female === '—'
        ? '—'
        : `${t('M')} ${male} / ${t('F')} ${female}`;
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

/** "57-61 kg"; a category with one limit is "up to 55 kg" or "over 100 kg". */
export function weightRangeLabel(
    { min_weight: min, max_weight: max }: WeightCategory,
    t: (key: string) => string,
): string {
    // Stored with two decimals; Number() drops the empty ones.
    if (min !== null && max !== null) {
        return `${Number(min)}-${Number(max)} kg`;
    }

    if (max !== null) {
        return t('up to :weight kg').replace(':weight', String(Number(max)));
    }

    if (min !== null) {
        return t('over :weight kg').replace(':weight', String(Number(min)));
    }

    return '—';
}
