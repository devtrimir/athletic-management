import { index as assignmentsIndex } from '@/actions/App/Http/Controllers/ExternalCoachingAssignmentController';
import {
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import type { AssignmentFilters } from './types';

/** Filters of the assignment list. The search box looks for the member. */
export function useAssignmentFilters(filters: AssignmentFilters) {
    const { apply: visit, clear } = useListingFilters(assignmentsIndex.url());
    const apply = (patch: AssignmentFilters) => visit(filters, patch);
    const [search, setSearch] = useDebouncedSearch(
        filters.member_query,
        (member_query) => apply({ member_query }),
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

export type AssignmentFiltersState = ReturnType<typeof useAssignmentFilters>;
