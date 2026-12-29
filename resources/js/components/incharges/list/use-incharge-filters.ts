import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import {
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import type { InchargeFilters } from './types';

const FILTER_KEYS = [
    'q',
    'rank',
    'sport_id',
    'session_id',
    'assignment',
    'status',
] as const;

/** Filters of the in-charge list. Changing one reloads the list from the first page. */
export function useInchargeFilters(filters: InchargeFilters, perPage: number) {
    const { apply: visit, clear } = useListingFilters(
        InchargeController.index.url(),
        { per_page: String(perPage) },
    );
    const apply = (patch: Partial<InchargeFilters>) => visit(filters, patch);
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        apply({ q }),
    );

    return {
        filters,
        apply,
        clear,
        search,
        setSearch,
        hasFilters: FILTER_KEYS.some((key) => Boolean(filters[key])),
    };
}

export type InchargeFiltersState = ReturnType<typeof useInchargeFilters>;
