import { router } from '@inertiajs/react';
import { index as tournamentsIndex } from '@/actions/App/Http/Controllers/TournamentController';
import {
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import type { TournamentFilters } from './types';

/** Filters of the tournament list. The current session does not count as a filter. */
export function useTournamentFilters(
    filters: TournamentFilters,
    defaultSessionId: number | null,
) {
    const indexUrl = tournamentsIndex.url();
    const { apply: visit } = useListingFilters(indexUrl);
    const apply = (patch: TournamentFilters) => visit(filters, patch);
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        apply({ q }),
    );
    const isDefaultSession =
        !filters.session_id || filters.session_id === String(defaultSessionId);

    /** Loads the page afresh, so the selected rows are cleared too. */
    function clear(): void {
        router.get(indexUrl, {}, { preserveState: false, replace: true });
    }

    return {
        filters,
        apply,
        clear,
        search,
        setSearch,
        isDefaultSession,
        hasFilters:
            Boolean(filters.q || filters.tier_id || filters.sport_id) ||
            !isDefaultSession,
    };
}

export type TournamentFiltersState = ReturnType<typeof useTournamentFilters>;
