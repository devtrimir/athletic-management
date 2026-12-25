import { usePage } from '@inertiajs/react';
import { events as tournamentEvents } from '@/actions/App/Http/Controllers/TournamentProfileTabController';
import { listingUrl, useListingFilters } from '@/hooks/use-listing-filters';
import type { EventFilters } from './types';

const EVENT_PARAMS = [
    'q',
    'sport_id',
    'gender',
    'participation_status',
    'event_type',
    'print_orientation',
    'report_type',
].map((key) => `filter[${key}]`);

/** Filters of the tournament list, kept in the address so "Back" returns to the same list. */
export function useTournamentListParams(): Record<string, string> {
    const { url } = usePage();
    const params = new URLSearchParams(url.split('?')[1] ?? '');

    EVENT_PARAMS.forEach((param) => params.delete(param));

    return Object.fromEntries(params);
}

/** Filters of the events tab. Changing one reloads the events. */
export function useEventFilters(tournamentId: number, filters: EventFilters) {
    const listParams = useTournamentListParams();
    const { apply, clear } = useListingFilters(
        tournamentEvents.url(tournamentId),
        listParams,
    );

    return {
        filters,
        hasFilters: Object.values(filters).some(Boolean),
        apply: (patch: EventFilters) => apply(filters, patch),
        clear,
        /** Adds the current filters to an address. */
        withFilters: (path: string, extra: Record<string, string> = {}) =>
            listingUrl(path, { ...filters, ...extra }, listParams),
    };
}

export type EventFiltersState = ReturnType<typeof useEventFilters>;
