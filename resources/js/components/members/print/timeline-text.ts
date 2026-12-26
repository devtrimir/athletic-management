import { formatDate, parseDateValue } from '@/lib/dates';
import { printValue } from '@/lib/print-values';

const DATE_FIELDS = new Set([
    'Date of birth',
    'Joining date',
    'Promotion date',
    'Team since',
    'Effective on',
    'Joined on',
    'Left on',
    'Event date',
    'Cash reward date',
    'Awarded on',
    'Start date',
    'End date',
    'Attendance date',
    'Update date',
]);

/** Date, with the time when the value has one. */
export function timelineTime(value: string): string {
    const date = parseDateValue(value);

    if (!date) {
        return value;
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return formatDate(date);
    }

    return `${formatDate(date)} ${date.toTimeString().slice(0, 5)}`;
}

export function timelineValue(
    field: string,
    value: string | null,
    t: (key: string) => string,
): string {
    if (!value) {
        return '';
    }

    if (DATE_FIELDS.has(field)) {
        return formatDate(value);
    }

    if (field.toLowerCase().includes('amount') && !value.includes('₹')) {
        return `₹${value}`;
    }

    return String(printValue(value, t) ?? value);
}
