import { isoDate } from '@/lib/dates';
import type { AuditEntry } from './types';

export const PERIODS = [
    { value: 'month', label: 'Last one month', months: 1 },
    { value: 'quarter', label: 'Last quarter', months: 3 },
    { value: 'half_year', label: 'Last half year', months: 6 },
    { value: 'year', label: 'Last year', months: 12 },
] as const;

export type ChangeLogFilters = {
    search: string;
    year?: string;
    period?: string;
    /** First and last day as YYYY-MM-DD, or empty. */
    from: string;
    to: string;
    action?: string;
    subject?: string;
};

/** Values of the whole log that the filters offer. */
export type FilterChoices = {
    years: string[];
    actions: string[];
    subjects: string[];
};

export function choicesOf(entries: AuditEntry[]): FilterChoices {
    return {
        years: entries.map((entry) => entry.year),
        actions: entries.map((entry) => entry.action),
        subjects: entries.map((entry) => entry.subject),
    };
}

export const NO_FILTERS: ChangeLogFilters = { search: '', from: '', to: '' };

function periodStart(value: string | undefined): string {
    const period = PERIODS.find((option) => option.value === value);

    if (!period) {
        return '';
    }

    const now = new Date();

    return isoDate(
        new Date(
            now.getFullYear(),
            now.getMonth() - period.months,
            now.getDate(),
        ),
    );
}

/** A period fills in its first day and lasts until now; without a period both dates are emptied. */
export function periodFilters(period: string | undefined) {
    return { period, from: periodStart(period), to: '' };
}

function matchesSearch(entry: AuditEntry, search: string): boolean {
    const texts = [
        entry.by,
        entry.subject,
        ...entry.changes.flatMap((change) => [
            change.field,
            change.old,
            change.new,
        ]),
    ];
    const query = search.toLowerCase();

    return texts.some((text) => text?.toLowerCase().includes(query));
}

export function filterEntries(
    entries: AuditEntry[],
    { search, year, from, to, action, subject }: ChangeLogFilters,
): AuditEntry[] {
    return entries.filter(
        (entry) =>
            (!year || entry.year === year) &&
            (!from || entry.date >= from) &&
            (!to || entry.date <= to) &&
            (!action || entry.action === action) &&
            (!subject || entry.subject === subject) &&
            (!search || matchesSearch(entry, search)),
    );
}

/** The filters as the server expects them; empty ones are left out. */
export function filterQuery(filters: ChangeLogFilters): string {
    const params = new URLSearchParams();

    for (const [name, value] of Object.entries(filters)) {
        const text = value?.trim();

        if (text) {
            params.set(name, text);
        }
    }

    return params.toString();
}
