import { router } from '@inertiajs/react';
import type { OnChangeFn, SortingState } from '@tanstack/react-table';
import { index as coachesIndex } from '@/actions/App/Http/Controllers/CoachController';
import {
    listingUrl,
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import type { CoachFilters, CoachStatusScope } from './types';

const FILTER_KEYS = [
    'q',
    'blood_group',
    'coach_status',
    'gender',
    'has_certification',
    'certification_name',
    'certification_type',
    'sport_id',
    'assignment_role',
] as const;

const ASSIGNMENT_BY_SCOPE = { active: 'true', inactive: 'false' };

/**
 * The status tab decides the assignment filter: active coaches have a current
 * assignment, inactive ones do not. Only player-coaches can be either, so that
 * tab has a filter for it, which does not go along to another tab.
 */
function withAssignmentScope(
    filters: CoachFilters,
    statusScope: CoachStatusScope,
): CoachFilters {
    const chosenAssignment =
        filters.status_scope === 'player_coaches'
            ? filters.has_active_assignment
            : undefined;

    return {
        ...filters,
        status_scope: statusScope,
        has_active_assignment:
            statusScope === 'player_coaches'
                ? chosenAssignment
                : ASSIGNMENT_BY_SCOPE[statusScope],
    };
}

/** The server marks a descending sort with a leading minus, as in `-pno`. */
function parseSort(sort: string | null | undefined): SortingState {
    if (!sort) {
        return [];
    }

    return [{ id: sort.replace(/^-/, ''), desc: sort.startsWith('-') }];
}

/** Filters and sorting of the coaches list. Changing one reloads the list from the first page. */
export function useCoachFilters(
    filters: CoachFilters,
    sort: string | null | undefined,
    perPage: number,
) {
    const indexUrl = coachesIndex.url();
    const pageSize = { per_page: String(perPage) };
    const statusScope = filters.status_scope ?? 'active';
    const scopedFilters = withAssignmentScope(filters, statusScope);
    const sorting = parseSort(sort);
    const { apply: visit } = useListingFilters(indexUrl, {
        ...pageSize,
        ...(sort && { sort }),
    });
    const apply = (patch: Partial<CoachFilters>) =>
        visit(withAssignmentScope({ ...filters, ...patch }, statusScope));
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        apply({ q }),
    );

    // Unlike `visit`, this goes back to the top of the page.
    function reload(
        values: CoachFilters,
        extraParams: Record<string, string> = {},
    ): void {
        router.get(
            listingUrl(indexUrl, values, { ...pageSize, ...extraParams }),
            {},
            { preserveState: true, replace: true },
        );
    }

    const setSorting: OnChangeFn<SortingState> = (updater) => {
        const [next] =
            typeof updater === 'function' ? updater(sorting) : updater;

        reload(
            scopedFilters,
            next && { sort: `${next.desc ? '-' : ''}${next.id}` },
        );
    };

    return {
        filters,
        scopedFilters,
        apply,
        search,
        setSearch,
        sorting,
        setSorting,
        statusScope,
        hasFilters:
            FILTER_KEYS.some((key) => Boolean(filters[key])) ||
            (statusScope === 'player_coaches' &&
                Boolean(filters.has_active_assignment)),
        clearAll: () => reload({ status_scope: statusScope }),
        statusScopeUrl: (scope: CoachStatusScope) =>
            listingUrl(indexUrl, withAssignmentScope(filters, scope), pageSize),
    };
}

export type CoachFiltersState = ReturnType<typeof useCoachFilters>;
