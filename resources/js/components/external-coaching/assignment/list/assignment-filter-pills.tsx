import { DateRangePill } from '@/components/data-table/filter-pill/date-range-pill';
import { dateRangePresets } from '@/components/data-table/filter-pill/date-range-presets';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { TextFilterPill } from '@/components/data-table/filter-pill/text-filter-pill';
import { useTranslation } from '@/hooks/use-translation';
import { translateValue } from '@/lib/external-coaching';
import type { AssignmentFilterLists } from './types';
import type { AssignmentFiltersState } from './use-assignment-filters';

export function AssignmentFilterPills({
    state: { filters, apply },
    lists: { statuses, sports },
}: {
    state: AssignmentFiltersState;
    lists: AssignmentFilterLists;
}) {
    const { t } = useTranslation();

    return (
        <>
            <TextFilterPill
                label={t('Coach')}
                value={filters.coach_query ?? ''}
                placeholder={t('Coach name or phone')}
                onApply={(value) => apply({ coach_query: value })}
            />
            <OptionFilterPill
                label={t('Status')}
                options={statuses.map((status) => ({
                    value: status,
                    label: translateValue(status, t),
                }))}
                value={filters.status}
                onChange={(value) => apply({ status: value })}
            />
            <OptionFilterPill
                label={t('Sport')}
                options={namedOptions(sports)}
                value={filters.sport_id}
                onChange={(value) => apply({ sport_id: value })}
                searchPlaceholder={t('Search by sport')}
            />
            <DateRangePill
                label={t('Start date')}
                from={filters.start_date_from ?? ''}
                to={filters.start_date_to ?? ''}
                presets={dateRangePresets(t)}
                onChange={(from, to) =>
                    apply({ start_date_from: from, start_date_to: to })
                }
            />
        </>
    );
}
