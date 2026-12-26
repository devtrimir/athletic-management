import { index as externalCoachesIndex } from '@/actions/App/Http/Controllers/ExternalCoachController';
import {
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import type { ExternalCoachFilters } from './types';

/** Filters of the external coach list. Changing one reloads the list from the first page. */
export function useExternalCoachFilters(
    filters: ExternalCoachFilters,
    perPage: number,
) {
    const { apply: visit, clear } = useListingFilters(
        externalCoachesIndex.url(),
        { per_page: String(perPage) },
    );
    const apply = (patch: ExternalCoachFilters) => visit(filters, patch);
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

export type ExternalCoachFiltersState = ReturnType<
    typeof useExternalCoachFilters
>;
