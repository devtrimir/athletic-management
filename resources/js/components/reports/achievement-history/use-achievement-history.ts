import { useState } from 'react';
import AchievementHistoryController from '@/actions/App/Http/Controllers/Api/V1/AchievementHistoryController';
import { useQuickViewData } from '@/hooks/use-quick-view-data';
import type { AchievementPage } from './types';

const NO_FILTERS = {
    session_id: '',
    sport_id: '',
    tier_id: '',
    unit_id: '',
    tournament_id: '',
    member_name: '',
    pno: '',
    event_name: '',
};

type FilterKey = keyof typeof NO_FILTERS;
type AchievementFilters = Record<FilterKey, string>;

/** The filters as the server sends them. */
export type AchievementFilterProps = Record<FilterKey, number | string | null>;

function initialFilters(props: AchievementFilterProps): AchievementFilters {
    const filters = { ...NO_FILTERS };

    for (const key of Object.keys(NO_FILTERS) as FilterKey[]) {
        filters[key] = String(props[key] || '');
    }

    return filters;
}

/**
 * Filters of the achievement history and one page of the rows they find. The
 * first rows come with the page, so nothing is loaded until something changes.
 */
export function useAchievementHistory(
    props: AchievementFilterProps,
    initialData: AchievementPage,
) {
    const [filters, setFilters] = useState(() => initialFilters(props));
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(25);
    const [wasChanged, setWasChanged] = useState(false);

    const query = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== ''),
    );
    const { data, error } = useQuickViewData<AchievementPage>(
        AchievementHistoryController.url({
            query: { ...query, page, per_page: perPage },
        }),
        wasChanged,
        { keepOldData: true, initialData },
    );

    function apply(changes: Partial<AchievementFilters>): void {
        setFilters((current) => ({ ...current, ...changes }));
        openPage(1);
    }

    function openPage(nextPage: number): void {
        setPage(nextPage);
        setWasChanged(true);
    }

    function changePerPage(rows: number): void {
        setPerPage(rows);
        openPage(1);
    }

    return {
        filters,
        achievements: data,
        error,
        perPage,
        openPage,
        changePerPage,
        hasFilters: Object.keys(query).length > 0,
        apply,
        clearAll: () => apply(NO_FILTERS),
    };
}

export type AchievementHistoryState = ReturnType<typeof useAchievementHistory>;
