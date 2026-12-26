import { formatDate } from '@/lib/dates';

/** Turns a field name such as "home_district" or "homeDistrict" into "Home District". */
export function humanizeField(field: string): string {
    return field
        .replace(/_/g, ' ')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

/** Short words are mostly abbreviations, such as PNO or NIS, so they are written in capitals. */
function humanizeWord(word: string): string {
    if (word.length <= 4) {
        return word.toUpperCase();
    }

    return `${word[0].toUpperCase()}${word.slice(1)}`;
}

/** Turns a stored value into readable text; an empty value becomes "—". */
export function humanizeValue(value: string | null): string {
    const trimmed = value?.trim();

    if (!trimmed) {
        return '—';
    }

    if (trimmed.toLowerCase() === 'true') {
        return 'Yes';
    }

    if (trimmed.toLowerCase() === 'false') {
        return 'No';
    }

    if (/^\d{4}-\d{2}-\d{2}(T|$)/.test(trimmed)) {
        return formatDate(trimmed) || '—';
    }

    if (!/^[a-zA-Z]/.test(trimmed)) {
        return trimmed;
    }

    return trimmed
        .toLowerCase()
        .split(/[\s_-]+/)
        .filter(Boolean)
        .map(humanizeWord)
        .join(' ');
}
