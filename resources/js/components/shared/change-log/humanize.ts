import { formatDate } from '@/lib/dates';

/** The translated field name; without a translation, "home_district" or "homeDistrict" becomes "Home District". */
export function fieldLabel(field: string, t: (key: string) => string): string {
    const translated = t(field);

    if (translated !== field) {
        return translated;
    }

    const readable = field
        .replace(/_/g, ' ')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\b\w/g, (char) => char.toUpperCase());

    return t(readable);
}

/** Abbreviations in stored codes, such as the rank HEAD_CONSTABLE_PAC. */
const ABBREVIATIONS = new Set([
    'ADDL',
    'ADG',
    'AIPSC',
    'AP',
    'ASI',
    'ASP',
    'CP',
    'DG',
    'DIG',
    'DSP',
    'GD',
    'IG',
    'NIS',
    'PAC',
    'PNO',
    'SP',
    'SSF',
    'SSP',
]);

function humanizeWord(word: string): string {
    const upper = word.toUpperCase();

    return ABBREVIATIONS.has(upper)
        ? upper
        : `${upper[0]}${word.slice(1).toLowerCase()}`;
}

/** A code is one word in capitals or small letters, or has words joined with "_". */
function isCode(value: string): boolean {
    const isSingleWord = /^([A-Z]+|[a-z]+)$/.test(value);
    const hasJoinedWords = /^[A-Za-z ]+(_[A-Za-z ]+)+$/.test(value);

    return isSingleWord || hasJoinedWords;
}

/**
 * Turns a stored value into readable text; an empty value becomes "—". Only
 * codes are reworded: names, addresses and remarks stay as they were typed.
 */
export function humanizeValue(
    value: string | null,
    t: (key: string) => string,
): string {
    const trimmed = value?.trim();

    if (!trimmed) {
        return '—';
    }

    if (trimmed.toLowerCase() === 'true') {
        return t('Yes');
    }

    if (trimmed.toLowerCase() === 'false') {
        return t('No');
    }

    // Codes such as "SPORTS_QUOTA" have a text of their own.
    const translated = t(trimmed);

    if (translated !== trimmed) {
        return translated;
    }

    if (/^\d{4}-\d{2}-\d{2}(T|$)/.test(trimmed)) {
        return formatDate(trimmed) || '—';
    }

    if (!isCode(trimmed)) {
        return trimmed;
    }

    return t(
        trimmed
            .split(/[\s_]+/)
            .map(humanizeWord)
            .join(' '),
    );
}
