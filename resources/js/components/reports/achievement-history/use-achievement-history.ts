import { useState } from 'react';
import AchievementHistoryController from '@/actions/App/Http/Controllers/Api/V1/AchievementHistoryController';
import { useQuickViewData } from '@/hooks/use-quick-view-data';
import type { AchievementHistoryData } from './types';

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
 * Filters of the achievement history and the rows they find. The page comes
 * with its first rows, so nothing is loaded until a filter changes.
 */
export function useAchievementHistory(
    props: AchievementFilterProps,
    initialData: AchievementHistoryData,
) {
    const [filters, setFilters] = useState(() => initialFilters(props));
    const [wasChanged, setWasChanged] = useState(false);

    const query = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== ''),
    );
    const { data } = useQuickViewData<AchievementHistoryData>(
        AchievementHistoryController.url({ query }),
        wasChanged,
        { keepOldData: true, initialData },
    );

    function apply(changes: Partial<AchievementFilters>): void {
        setFilters((current) => ({ ...current, ...changes }));
        setWasChanged(true);
    }

    return {
        filters,
        rows: data?.data ?? [],
        ranks: data?.ranks ?? initialData.ranks,
        hasFilters: Object.keys(query).length > 0,
        apply,
        clearAll: () => apply(NO_FILTERS),
    };
}

export type AchievementHistoryState = ReturnType<typeof useAchievementHistory>;
