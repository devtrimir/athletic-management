import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { useTranslation } from '@/hooks/use-translation';
import { yearOptions } from '../year-options';
import type { CalendarFiltersState } from './use-calendar-filters';

export function CalendarFilterPills({
    state: { filters, apply },
    years,
}: {
    state: CalendarFiltersState;
    years: (string | number)[];
}) {
    const { t } = useTranslation();

    return (
        <>
            <OptionFilterPill
                label={t('Year')}
                options={yearOptions(years)}
                value={filters.year}
                onChange={(year) => apply({ year })}
            />
            <OptionFilterPill
                label={t('Report status')}
                options={[
                    { value: 'arrived', label: t('Report arrived') },
                    { value: 'missing', label: t('Report not arrived') },
                ]}
                value={filters.report_arrived}
                onChange={(status) => apply({ report_arrived: status })}
            />
        </>
    );
}
