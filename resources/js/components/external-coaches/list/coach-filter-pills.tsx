import type { ReactNode } from 'react';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import type { ExternalCoachFilterLists } from './types';
import type { ExternalCoachFiltersState } from './use-external-coach-filters';

/** One element per filter, because the list layout moves those that do not fit behind "More filters". */
export function coachFilterPills(
    { filters, apply }: ExternalCoachFiltersState,
    { statuses, sports, trainingVenues }: ExternalCoachFilterLists,
    t: (key: string) => string,
): ReactNode[] {
    return [
        <OptionFilterPill
            key="status"
            label={t('Status')}
            options={statuses.map((status) => ({
                value: status,
                label: t(status),
            }))}
            value={filters.status}
            onChange={(value) => apply({ status: value })}
        />,
        <OptionFilterPill
            key="sport_id"
            label={t('Sport')}
            options={namedOptions(sports)}
            value={filters.sport_id}
            onChange={(value) => apply({ sport_id: value })}
            searchPlaceholder={t('Search sports…')}
        />,
        <OptionFilterPill
            key="training_venue_id"
            label={t('Training venue')}
            options={namedOptions(trainingVenues)}
            value={filters.training_venue_id}
            onChange={(value) => apply({ training_venue_id: value })}
            searchPlaceholder={t('Search venues…')}
        />,
    ];
}
