import { index as venuesIndex } from '@/actions/App/Http/Controllers/TrainingVenueController';
import {
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import type { VenueFilters } from './types';

/** Filters of the venue list. Changing one reloads the list from the first page. */
export function useVenueFilters(filters: VenueFilters, perPage: number) {
    const { apply: visit, clear } = useListingFilters(venuesIndex.url(), {
        per_page: String(perPage),
    });
    const apply = (patch: VenueFilters) => visit(filters, patch);
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        apply({ q }),
    );

    return {
        filters,
        apply,
        clear,
        search,
        setSearch,
        hasFilters: Object.values(filters).some(Boolean),
    };
}

export type VenueFiltersState = ReturnType<typeof useVenueFilters>;
