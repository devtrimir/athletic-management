import { humanizeCode } from '@/lib/print-values';
import type { Member } from './types';

export function displayPostingLocation(member: Member): string | null {
    return member.current_unit?.name ?? member.posting_district?.name ?? null;
}

export function eventClassLabel(
    value: string | null | undefined,
    t: (key: string) => string,
): string {
    switch (value) {
        case 'M':
            return t('Male');
        case 'F':
            return t('Female');
        case 'O':
            return t('Other gender');
        default:
            return value ?? '—';
    }
}

export function statusLabel(
    value: string | null | undefined,
    t: (key: string) => string,
): string {
    if (!value) {
        return '';
    }

    const translated = t(value);

    return translated === value ? humanizeCode(value) : translated;
}
