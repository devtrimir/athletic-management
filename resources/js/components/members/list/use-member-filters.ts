import { useState } from 'react';
import { index as membersIndex } from '@/actions/App/Http/Controllers/MemberController';
import {
    listingUrl,
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import type { MemberFilters, MemberStatusScope } from './types';

const FILTER_KEYS = [
    'q',
    'player_category',
    'player_level',
    'rank',
    'current_unit_id',
    'home_district_id',
    'posting_district_id',
    'gender',
    'blood_group',
    'joining_year_from',
    'joining_year_to',
] as const;

function statusScopeOf(filters: MemberFilters): MemberStatusScope {
    if (filters.status_scope) {
        return filters.status_scope;
    }

    return filters.current_status && filters.current_status !== 'ACTIVE'
        ? 'inactive'
        : 'active';
}

/** Filters of the members list. Changing one reloads the list from the first page. */
export function useMemberFilters(filters: MemberFilters, perPage: number) {
    const indexUrl = membersIndex.url();
    const pageSize = { per_page: String(perPage) };
    const { apply: visit, clear: visitWithoutFilters } = useListingFilters(
        indexUrl,
        pageSize,
    );
    const apply = (patch: Partial<MemberFilters>) => visit(filters, patch);
    const [search, setSearch] = useDebouncedSearch(filters.q, (q) =>
        apply({ q }),
    );
    // Typed years are applied on blur or Enter only, to avoid a request per digit.
    const [yearFrom, setYearFrom] = useState(filters.joining_year_from ?? '');
    const [yearTo, setYearTo] = useState(filters.joining_year_to ?? '');
    const selectedSportIds =
        filters.sport_ids ?? (filters.sport_id ? [filters.sport_id] : []);

    function clearYears(): void {
        setYearFrom('');
        setYearTo('');
    }

    return {
        filters,
        apply,
        search,
        setSearch,
        joiningYears: { yearFrom, setYearFrom, yearTo, setYearTo, clearYears },
        selectedSportIds,
        statusScope: statusScopeOf(filters),
        hasFilters:
            selectedSportIds.length > 0 ||
            FILTER_KEYS.some((key) => Boolean(filters[key])),
        clearAll: () => {
            clearYears();
            visitWithoutFilters();
        },
        statusScopeUrl: (scope: MemberStatusScope) =>
            listingUrl(
                indexUrl,
                {
                    ...filters,
                    status_scope: scope,
                    current_status: undefined,
                },
                pageSize,
            ),
    };
}

export type MemberFiltersState = ReturnType<typeof useMemberFilters>;
