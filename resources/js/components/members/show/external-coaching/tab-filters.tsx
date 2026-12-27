import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateRange } from '@/lib/dates';
import type { ExternalCoachingData, ExternalTraining } from './types';
import { useTabAddress } from './use-tab-address';

/** The dates come first: an athlete often trains with the same coach again. */
function trainingLabel(training: ExternalTraining): string {
    return [
        formatDateRange(training.start_date, training.end_date),
        training.external_coach?.name,
        training.sport?.name,
    ]
        .filter(Boolean)
        .join(' · ');
}

/** Both filters count for the summary and for all views. */
export function TabFilters({
    filters,
    trainings,
    years,
}: Pick<ExternalCoachingData, 'filters' | 'trainings' | 'years'>) {
    const { t } = useTranslation();
    const { open } = useTabAddress();

    return (
        <div className="flex flex-wrap items-center gap-2">
            <OptionFilterPill
                label={t('Training')}
                options={trainings.map((training) => ({
                    value: String(training.id),
                    label: trainingLabel(training),
                }))}
                value={filters.training?.toString()}
                onChange={(training) => open({ training })}
                activeLabelClass="max-w-72"
            />
            <OptionFilterPill
                label={t('Year')}
                options={years.map((year) => ({
                    value: String(year),
                    label: String(year),
                }))}
                value={filters.year?.toString()}
                onChange={(year) => open({ year })}
            />
        </div>
    );
}
