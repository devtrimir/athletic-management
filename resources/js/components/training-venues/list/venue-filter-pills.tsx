import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { useTranslation } from '@/hooks/use-translation';
import { translateValue } from '@/lib/external-coaching';
import type { VenueFilterLists } from './types';
import type { VenueFiltersState } from './use-venue-filters';

/** City and state are filtered by their text, so it is also the value. */
function textOptions(values: string[]) {
    return values.map((value) => ({ value, label: value }));
}

export function VenueFilterPills({
    state: { filters, apply },
    lists: { statuses, cities, states, coaches, sports },
}: {
    state: VenueFiltersState;
    lists: VenueFilterLists;
}) {
    const { t } = useTranslation();

    return (
        <>
            <OptionFilterPill
                label={t('Status')}
                options={statuses.map((status) => ({
                    value: status,
                    label: translateValue(status, t),
                }))}
                value={filters.status}
                onChange={(status) => apply({ status })}
            />
            <OptionFilterPill
                label={t('City')}
                options={textOptions(cities)}
                value={filters.city}
                onChange={(city) => apply({ city })}
                searchPlaceholder={t('Search…')}
            />
            <OptionFilterPill
                label={t('State')}
                options={textOptions(states)}
                value={filters.state}
                onChange={(state) => apply({ state })}
                searchPlaceholder={t('Search…')}
            />
            <OptionFilterPill
                label={t('External coach')}
                options={namedOptions(coaches)}
                value={filters.coach_id}
                onChange={(id) => apply({ coach_id: id })}
                searchPlaceholder={t('Search coaches…')}
            />
            <OptionFilterPill
                label={t('Sport')}
                options={namedOptions(sports)}
                value={filters.sport_id}
                onChange={(id) => apply({ sport_id: id })}
                searchPlaceholder={t('Search sports…')}
            />
        </>
    );
}
