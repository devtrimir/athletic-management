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

export const NO_FILTERS: ChangeLogFilters = { search: '', from: '', to: '' };

function isoDay(date: Date): string {
    return date.toISOString().slice(0, 10);
}

function periodStart(value: string | undefined): string | null {
    const period = PERIODS.find((option) => option.value === value);

    if (!period) {
        return null;
    }

    const now = new Date();

    return isoDay(
        new Date(
            now.getFullYear(),
            now.getMonth() - period.months,
            now.getDate(),
        ),
    );
}

/** A period also fills in both dates; without a period they are emptied. */
export function periodFilters(period: string | undefined) {
    const from = periodStart(period);

    return { period, from: from ?? '', to: from ? isoDay(new Date()) : '' };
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
    { search, year, period, action, subject }: ChangeLogFilters,
): AuditEntry[] {
    const start = periodStart(period);

    return entries.filter(
        (entry) =>
            (!year || entry.year === year) &&
            (!start || entry.date >= start) &&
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
