import { format, isValid, parseISO } from 'date-fns';

/** Reads the stored value (yyyy-mm-dd, with or without a time). */
export function parseStoredDate(value: string): Date | undefined {
    const datePart = /^\d{4}-\d{2}-\d{2}/.exec(value.trim());

    if (!datePart) {
        return undefined;
    }

    const parsed = parseISO(datePart[0]);

    return isValid(parsed) ? parsed : undefined;
}

/** Reads a date typed by the user; undefined while it is incomplete or not a real day. */
export function parseTypedDate(value: string): Date | undefined {
    const trimmed = value.trim();

    // Accept only fully-formed dates; partial input must never parse.
    const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed);
    const dmySlash = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
    const dmyDash = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(trimmed);
    // Bare 8 digits: ddmmyyyy (placeholder format dd/mm/yyyy).
    const dmyCompact = /^(\d{2})(\d{2})(\d{4})$/.exec(trimmed);

    const parts = iso ?? dmySlash ?? dmyDash ?? dmyCompact;

    if (!parts) {
        return undefined;
    }

    const [, first, second, third] = parts;
    const [year, month, day] = iso
        ? [Number(first), Number(second), Number(third)]
        : [Number(third), Number(second), Number(first)];

    if (month < 1 || month > 12 || day < 1 || day > 31) {
        return undefined;
    }

    const parsed = new Date(year, month - 1, day);

    // Reject overflows like 31/02/2026 rolling into March.
    return parsed.getFullYear() === year &&
        parsed.getMonth() === month - 1 &&
        parsed.getDate() === day
        ? parsed
        : undefined;
}

/** The stored value as dd/mm/yyyy, or unchanged when it is not a date. */
export function displayStoredDate(value: string): string {
    const parsed = parseStoredDate(value);

    return parsed ? format(parsed, 'dd/MM/yyyy') : value;
}

/** Adds the separators of dd/mm/yyyy while the user types. */
export function maskTypedDate(value: string): string {
    // Pasted ISO dates pass through untouched.
    if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(value.trim())) {
        return value.trim();
    }

    // Digits-only input: auto-insert the dd/mm/yyyy separators.
    if (/^\d+$/.test(value)) {
        const digits = value.slice(0, 8);

        if (digits.length <= 2) {
            return digits;
        }

        if (digits.length <= 4) {
            return `${digits.slice(0, 2)}/${digits.slice(2)}`;
        }

        return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    }

    // Input already contains separators (e.g. editing an existing date):
    // keep the user's cursor-level edit, only strip invalid characters.
    const sanitized = value.replace(/[^\d/-]/g, '').slice(0, 10);

    // Sequential typing continues past the month segment (e.g. "12/052"):
    // the digits-only mask never sees this because of the first slash, so
    // insert the second separator here.
    if (/^\d{2}\/\d{1,4}$/.test(sanitized)) {
        const digits = sanitized.replace(/\D/g, '').slice(0, 8);

        if (digits.length > 4) {
            return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
        }
    }

    return sanitized;
}
