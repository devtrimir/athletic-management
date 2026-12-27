import { index as attendancesIndex } from '@/actions/App/Http/Controllers/ExternalTrainingAttendanceController';
import {
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import type { AttendanceFilters } from './types';

/** Filters of the attendance list. They live in the page address. */
export function useAttendanceFilters(
    filters: AttendanceFilters,
    perPage: number,
) {
    const { apply: visit, clear } = useListingFilters(attendancesIndex.url(), {
        per_page: String(perPage),
    });
    const apply = (changes: Partial<AttendanceFilters>) =>
        visit(filters, changes);
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        apply({ q }),
    );

    return {
        filters,
        apply,
        clear,
        search,
        setSearch,
        // The server also sends a list of ids, which is empty for most visits.
        hasFilters: Object.values(filters).flat().some(Boolean),
    };
}

export type AttendanceFiltersState = ReturnType<typeof useAttendanceFilters>;
