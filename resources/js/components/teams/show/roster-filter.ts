import { matchesSearch } from './helpers';

export type RosterFilter = { session: string; role: string; search: string };

export const EMPTY_ROSTER_FILTER: RosterFilter = {
    session: '',
    role: '',
    search: '',
};

export function isRosterFilterActive(filter: RosterFilter): boolean {
    return Boolean(filter.session || filter.role || filter.search);
}

/** Checks one player or coach row. searchValues are the texts the search box looks in. */
export function matchesRosterFilter(
    row: { role: string | null; session: { id: number } | null },
    searchValues: (string | null | undefined)[],
    filter: RosterFilter,
): boolean {
    if (filter.session && String(row.session?.id) !== filter.session) {
        return false;
    }

    if (filter.role && row.role !== filter.role) {
        return false;
    }

    return !filter.search || matchesSearch(filter.search, searchValues);
}
