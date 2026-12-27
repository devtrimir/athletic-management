import type { ReactNode } from 'react';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { TextFilterPill } from '@/components/data-table/filter-pill/text-filter-pill';
import type { TeamFilterLists } from './types';
import type { TeamFiltersState } from './use-team-filters';

/** One element per filter, because the list layout moves those that do not fit behind "More filters". */
export function teamFilterPills(
    { filters, apply }: TeamFiltersState,
    lists: TeamFilterLists,
    t: (key: string) => string,
): ReactNode[] {
    return [
        <OptionFilterPill
            key="sport_id"
            label={t('Sport')}
            options={namedOptions(lists.sports)}
            value={filters.sport_id}
            onChange={(value) => apply({ sport_id: value })}
            searchPlaceholder={t('Search sports…')}
        />,
        <OptionFilterPill
            key="location_type"
            label={t('Location')}
            options={[
                { value: 'unit', label: t('Unit') },
                { value: 'district', label: t('District') },
            ]}
            value={filters.location_type}
            onChange={(value) => apply({ location_type: value })}
        />,
        <OptionFilterPill
            key="district_id"
            label={t('District')}
            options={namedOptions(lists.districts)}
            value={filters.district_id}
            onChange={(value) => apply({ district_id: value })}
            searchPlaceholder={t('Search districts…')}
        />,
        <OptionFilterPill
            key="unit_id"
            label={t('Unit')}
            options={namedOptions(lists.units)}
            value={filters.unit_id}
            onChange={(value) => apply({ unit_id: value })}
            searchPlaceholder={t('Search units…')}
        />,
        <TextFilterPill
            key="pno"
            label={t('PNO')}
            value={filters.pno ?? ''}
            placeholder={t('Search by PNO…')}
            onApply={(value) => apply({ pno: value })}
        />,
    ];
}
