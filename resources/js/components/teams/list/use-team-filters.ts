import { router } from '@inertiajs/react';
import { index as teamsIndex } from '@/actions/App/Http/Controllers/TeamController';
import {
    listingUrl,
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import type { TeamFilters } from './types';

// The session is not listed: every view of the page has one.
const FILTER_KEYS = [
    'is_active',
    'q',
    'pno',
    'sport_id',
    'district_id',
    'unit_id',
    'location_type',
] as const;

/** Filters of the teams list. Changing one reloads the list from the first page. */
export function useTeamFilters(filters: TeamFilters, perPage: number) {
    const indexUrl = teamsIndex.url();
    const pageSize = { per_page: String(perPage) };
    const { apply: visit, clear } = useListingFilters(indexUrl, pageSize);
    const apply = (patch: Partial<TeamFilters>) => visit(filters, patch);
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        apply({ q }),
    );
    const urlWith = (patch: Partial<TeamFilters>) =>
        listingUrl(indexUrl, { ...filters, ...patch }, pageSize);

    return {
        filters,
        apply,
        clear,
        search,
        setSearch,
        hasFilters: FILTER_KEYS.some((key) => Boolean(filters[key])),
        statusUrl: (isActive: string | undefined) =>
            urlWith({ is_active: isActive }),
        /** Another session is a different roster, so page state starts over. */
        changeSession: (sessionId: string) =>
            router.get(
                urlWith({ session_id: sessionId }),
                {},
                { replace: true },
            ),
    };
}

export type TeamFiltersState = ReturnType<typeof useTeamFilters>;
