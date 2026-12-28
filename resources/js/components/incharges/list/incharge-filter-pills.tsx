import type { ReactNode } from 'react';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { SERVICE_STATUSES } from '@/components/shared/service-status/service-status-dialog';
import { rankLabel } from '@/lib/ranks';
import type { InchargeFilterLists } from './types';
import type { InchargeFiltersState } from './use-incharge-filters';

/** One element per filter, because the list layout moves those that do not fit behind "More filters". */
export function inchargeFilterPills(
    { filters, apply }: InchargeFiltersState,
    { ranks = [], usedRanks, sports, sessions }: InchargeFilterLists,
    t: (key: string) => string,
): ReactNode[] {
    return [
        <OptionFilterPill
            key="rank"
            label={t('Rank')}
            options={usedRanks.map((rank) => ({
                value: rank,
                label: rankLabel(rank, ranks),
            }))}
            value={filters.rank}
            onChange={(value) => apply({ rank: value })}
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
            key="session_id"
            label={t('Session')}
            options={namedOptions(sessions)}
            value={filters.session_id}
            onChange={(value) => apply({ session_id: value })}
        />,
        <OptionFilterPill
            key="assignment"
            label={t('Assignment')}
            options={[
                { value: 'assigned', label: t('Assigned') },
                { value: 'unassigned', label: t('Not assigned') },
            ]}
            value={filters.assignment}
            onChange={(value) => apply({ assignment: value })}
        />,
        <OptionFilterPill
            key="status"
            label={t('Status')}
            options={SERVICE_STATUSES.map((status) => ({
                value: status,
                label: t(status),
            }))}
            value={filters.status}
            onChange={(value) => apply({ status: value })}
        />,
    ];
}
