/**
 * Formats a date string, Date object, or timestamp to DD/MM/YYYY (e.g., "01/05/1995").
 */
export function formatDate(
    value: string | Date | number | null | undefined,
    fallback: string = '',
): string {
    if (!value) {
        return fallback;
    }

    if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) {
            return fallback;
        }

        const day = String(value.getDate()).padStart(2, '0');
        const month = String(value.getMonth() + 1).padStart(2, '0');
        const year = value.getFullYear();

        return `${day}/${month}/${year}`;
    }

    if (typeof value === 'number') {
        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return fallback;
        }

        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();

        return `${day}/${month}/${year}`;
    }

    if (typeof value === 'string') {
        const trimmed = value.trim();

        if (!trimmed) {
            return fallback;
        }

        // If already DD/MM/YYYY
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
            return trimmed;
        }

        // YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss... (safe parsing without timezone offset bug)
        const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(trimmed);

        if (isoMatch) {
            const [, year, month, day] = isoMatch;

            return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
        }

        // DD-MM-YYYY
        const dmyDashMatch = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(trimmed);

        if (dmyDashMatch) {
            const [, day, month, year] = dmyDashMatch;

            return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
        }

        // Fallback to JS Date parsing
        const date = new Date(trimmed);

        if (Number.isNaN(date.getTime())) {
            return fallback;
        }

        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();

        return `${day}/${month}/${year}`;
    }

    return fallback;
}

/**
 * Formats a start and end date range in DD/MM/YYYY format (e.g., "01/05/1995 - 05/05/1995").
 */
export function formatDateRange(
    start: string | Date | number | null | undefined,
    end: string | Date | number | null | undefined,
    separator: string = ' - ',
    fallback: string = '—',
): string {
    const formattedStart = formatDate(start);
    const formattedEnd = formatDate(end);

    if (formattedStart && formattedEnd) {
        return formattedStart === formattedEnd
            ? formattedStart
            : `${formattedStart}${separator}${formattedEnd}`;
    }

    if (formattedStart) {
        return formattedStart;
    }

    if (formattedEnd) {
        return formattedEnd;
    }

    return fallback;
}

/**
 * Formats a "HH:mm" or "HH:mm:ss" time as 12-hour with AM/PM (e.g. "17:30:00" -> "5:30 PM").
 */
export function formatTime(
    value: string | null | undefined,
    fallback: string = '',
): string {
    const match = /^(\d{1,2}):(\d{2})/.exec((value ?? '').trim());

    if (!match) {
        return fallback;
    }

    const hours = Number(match[1]);
    const suffix = hours >= 12 ? 'PM' : 'AM';

    return `${hours % 12 || 12}:${match[2]} ${suffix}`;
}

/** "5:00 PM - 6:30 PM", or the fallback when either end is missing. */
export function formatTimeRange(
    start: string | null | undefined,
    end: string | null | undefined,
    separator: string = ' - ',
    fallback: string = '',
): string {
    const from = formatTime(start);
    const to = formatTime(end);

    return from && to ? `${from}${separator}${to}` : fallback;
}

/** YYYY-MM-DD in local time (toISOString() would use UTC and shift the day for IST). */
export function isoDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
}

/** Today as YYYY-MM-DD in the time zone of the user. */
export function todayIsoDate(): string {
    return isoDate(new Date());
}

/** Timestamp as date and time in the time zone of the user, e.g. "05 Dec 2026, 05:30 pm". */
export function formatDateTime(
    value: string | null | undefined,
    fallback: string = '',
    { withYear = true }: { withYear?: boolean } = {},
): string {
    if (!value) {
        return fallback;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: withYear ? 'numeric' : undefined,
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

/** True only for a real calendar day in YYYY-MM-DD, so 2026-02-31 is rejected. */
export function isValidIsoDate(value: string): boolean {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (!match) {
        return false;
    }

    const [, year, month, day] = match;
    const yearNumber = Number(year);
    const monthNumber = Number(month);
    const dayNumber = Number(day);
    const date = new Date(yearNumber, monthNumber - 1, dayNumber);

    if (Number.isNaN(date.getTime())) {
        return false;
    }

    return (
        date.getFullYear() === yearNumber &&
        date.getMonth() === monthNumber - 1 &&
        date.getDate() === dayNumber
    );
}

/** Typed date as YYYY-MM-DD, an empty string when blank, or null when invalid. */
export function normalizeDateInput(value: string): string | null {
    const trimmed = value.trim();

    if (!trimmed) {
        return '';
    }

    if (isValidIsoDate(trimmed)) {
        return trimmed;
    }

    const match = /^(\d{2})[/-](\d{2})[/-](\d{4})$/.exec(trimmed);

    if (!match) {
        return null;
    }

    const [, day, month, year] = match;
    const normalized = `${year}-${month}-${day}`;

    return isValidIsoDate(normalized) ? normalized : null;
}

/** Date-only values are read as local time, since new Date() would read them as UTC. */
export function parseDateValue(value: string): Date | null {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [year, month, day] = value.split('-').map(Number);
        const date = new Date(year, month - 1, day);

        return Number.isNaN(date.getTime()) ? null : date;
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}
