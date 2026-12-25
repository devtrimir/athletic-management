import { genderLabel } from '@/lib/coach';
export function participantRange(
    min: number | null,
    max: number | null,
): string {
    if (min === null && max === null) {
        return '—';
    }

    if (min !== null && max !== null && min === max) {
        return String(min);
    }

    return `${min ?? '—'}-${max ?? '—'}`;
}

export const GENDER_CLASSES = ['M', 'F', 'MIXED', 'OPEN'] as const;

const GENDER_CLASS_LABELS: Record<string, string> = {
    M: 'Men',
    F: 'Women',
    MIXED: 'Mixed',
    OPEN: 'Open',
};

export function genderClassLabel(
    value: string,
    t: (key: string) => string,
): string {
    return t(GENDER_CLASS_LABELS[value] ?? value);
}

/** The event page says "Male" and "Female" where the lists say "Men" and "Women". */
export function eventGenderLabel(
    value: string,
    t: (key: string) => string,
): string {
    return value === 'M' || value === 'F'
        ? genderLabel(value, t)
        : genderClassLabel(value, t);
}
