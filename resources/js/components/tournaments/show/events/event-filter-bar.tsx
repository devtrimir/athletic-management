import { X } from 'lucide-react';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { TextFilterPill } from '@/components/data-table/filter-pill/text-filter-pill';
import type { NamedItem } from '@/components/events/form/types';
import { useTranslation } from '@/hooks/use-translation';
import { GENDER_CLASSES, genderClassLabel } from '@/lib/events';
import type { EventFiltersState } from '../use-event-filters';

export function EventFilterBar({
    state: { filters, hasFilters, apply, clear },
    sports,
}: {
    state: EventFiltersState;
    sports: NamedItem[];
}) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-wrap items-center gap-2 border-b p-2">
            <TextFilterPill
                label={t('Search')}
                value={filters.q ?? ''}
                placeholder={t('Search events…')}
                onApply={(value) => apply({ q: value })}
            />
            <OptionFilterPill
                label={t('Sport')}
                options={namedOptions(sports)}
                value={filters.sport_id}
                onChange={(value) => apply({ sport_id: value })}
                searchPlaceholder={t('Search sports…')}
            />
            <OptionFilterPill
                label={t('Gender')}
                options={GENDER_CLASSES.map((genderClass) => ({
                    value: genderClass,
                    label: genderClassLabel(genderClass, t),
                }))}
                value={filters.gender}
                onChange={(value) => apply({ gender: value })}
            />
            <OptionFilterPill
                label={t('Participation')}
                options={[
                    { value: 'with', label: t('With participants') },
                    { value: 'without', label: t('Without participants') },
                ]}
                value={filters.participation_status}
                onChange={(value) => apply({ participation_status: value })}
            />
            <OptionFilterPill
                label={t('Type')}
                options={[
                    { value: 'individual', label: t('Individual') },
                    { value: 'team', label: t('Team') },
                ]}
                value={filters.event_type}
                onChange={(value) => apply({ event_type: value })}
            />
            <div className="min-w-0 flex-1" />
            {hasFilters && (
                <button
                    type="button"
                    className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
                    onClick={clear}
                >
                    <X className="mr-1 inline size-3" />
                    {t('Clear filters')}
                </button>
            )}
        </div>
    );
}
