import { useState } from 'react';
import MedalsPivotController from '@/actions/App/Http/Controllers/Api/V1/MedalsPivotController';
import { useQuickViewData } from '@/hooks/use-quick-view-data';
import type { MedalFiltersState } from '../filters/use-medal-filters';
import type { TallyMode, TallyRow } from './types';

/** Number of medals per tier, for all medals or for team events only. */
export function useMedalTally(filters: MedalFiltersState, isOpen: boolean) {
    const [mode, setMode] = useState<TallyMode>('tier');
    const query = filters.buildQuery(
        mode === 'team' ? { group_by: 'team' } : {},
    );
    const { data, error, loading } = useQuickViewData<{
        data: TallyRow[];
        group_by: TallyMode;
    }>(MedalsPivotController.url({ query }), isOpen, { keepOldData: true });

    function changeMode(nextMode: TallyMode): void {
        setMode(nextMode);

        if (nextMode === 'tier') {
            filters.setFilter('event_types', []);
        }
    }

    return {
        mode,
        changeMode,
        rows: data?.data ?? [],
        /** What the loaded rows count, which can still differ from `mode`. */
        loadedMode: data?.group_by ?? 'tier',
        error,
        loading: loading || (!data && !error),
    };
}
