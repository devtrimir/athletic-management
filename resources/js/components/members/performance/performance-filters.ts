import type { FilterOption, LedgerRow, PerformanceFilters } from './types';

export const ALL = 'all';
export const CURRENT_SESSION = 'current';
const NO_MEDAL = 'none';

export const NO_FILTERS: PerformanceFilters = {
    session: ALL,
    sport: ALL,
    tier: ALL,
    medal: ALL,
    award: ALL,
    view: ALL,
    dateFrom: '',
    dateTo: '',
};

export const MEDAL_OPTIONS: FilterOption[] = [
    { id: 'GOLD', name: 'GOLD' },
    { id: 'SILVER', name: 'SILVER' },
    { id: 'BRONZE', name: 'BRONZE' },
    { id: 'MERIT', name: 'MERIT' },
    { id: NO_MEDAL, name: 'No medal' },
];

export const VIEW_OPTIONS: FilterOption[] = [
    { id: 'medals', name: 'Achievements' },
    { id: 'awards', name: 'Awards' },
    { id: 'participation_only', name: 'Participation only' },
];

/** Keeps the first option for each id, in ledger order. */
function uniqueOptions(options: FilterOption[]): FilterOption[] {
    const seenIds = new Set<string>();

    return options.filter((option) => {
        if (seenIds.has(option.id)) {
            return false;
        }

        seenIds.add(option.id);

        return true;
    });
}

/** Only values that appear in this athlete's ledger are offered. */
export function ledgerFilterOptions(ledger: LedgerRow[]) {
    const sessions: FilterOption[] = [];
    const sports: FilterOption[] = [];
    const tiers: FilterOption[] = [];
    const awards: FilterOption[] = [];

    for (const row of ledger) {
        const tier = row.tournament?.tier;

        if (row.session.id !== null && row.session.name !== null) {
            sessions.push({
                id: String(row.session.id),
                name: row.session.name,
            });
        }

        if (row.sport) {
            sports.push({ id: String(row.sport.id), name: row.sport.name });
        }

        if (tier) {
            tiers.push({ id: String(tier.id), name: tier.label_hi });
        }

        for (const award of row.awards) {
            awards.push({ id: award.award_type, name: award.title });
        }
    }

    return {
        sessions: uniqueOptions(sessions),
        sports: uniqueOptions(sports),
        tiers: uniqueOptions(tiers),
        awards: uniqueOptions(awards),
    };
}

function matchesId(id: number | null | undefined, filter: string): boolean {
    return filter === ALL || String(id ?? '') === filter;
}

function matchesSession(
    row: LedgerRow,
    filter: string,
    currentSessionId: number | null,
): boolean {
    if (filter === CURRENT_SESSION) {
        return row.session.id === currentSessionId;
    }

    return matchesId(row.session.id, filter);
}

function matchesMedal(row: LedgerRow, filter: string): boolean {
    if (filter === ALL) {
        return true;
    }

    if (filter === NO_MEDAL) {
        return row.achievement === null;
    }

    return row.achievement?.medal_type === filter;
}

function matchesAward(row: LedgerRow, filter: string): boolean {
    return (
        filter === ALL ||
        row.awards.some((award) => award.award_type === filter)
    );
}

function matchesView(row: LedgerRow, view: string): boolean {
    const hasMedal = row.achievement !== null;
    const hasAward = row.awards.length > 0;

    switch (view) {
        case 'medals':
            return hasMedal;
        case 'awards':
            return hasAward;
        case 'participation_only':
            return !hasMedal && !hasAward;
        default:
            return true;
    }
}

/** A tournament without a date is hidden as soon as either date is set. */
function matchesDates(row: LedgerRow, from: string, to: string): boolean {
    if (!from && !to) {
        return true;
    }

    const date = row.tournament?.date_from;

    if (!date) {
        return false;
    }

    return (!from || date >= from) && (!to || date <= to);
}

export function filterLedger(
    ledger: LedgerRow[],
    filters: PerformanceFilters,
    currentSessionId: number | null,
): LedgerRow[] {
    return ledger.filter(
        (row) =>
            matchesSession(row, filters.session, currentSessionId) &&
            matchesId(row.sport?.id, filters.sport) &&
            matchesId(row.tournament?.tier?.id, filters.tier) &&
            matchesMedal(row, filters.medal) &&
            matchesAward(row, filters.award) &&
            matchesView(row, filters.view) &&
            matchesDates(row, filters.dateFrom, filters.dateTo),
    );
}
