import { index as calendarsIndex } from '@/actions/App/Http/Controllers/SportsCalendarController';
import {
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import type { CalendarFilters } from './types';

export function useCalendarFilters(filters: CalendarFilters) {
    const { apply: visit, clear } = useListingFilters(calendarsIndex.url());
    const apply = (patch: CalendarFilters) => visit(filters, patch);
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

export type CalendarFiltersState = ReturnType<typeof useCalendarFilters>;
