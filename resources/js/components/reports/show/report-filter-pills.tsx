import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { TextFilterPill } from '@/components/data-table/filter-pill/text-filter-pill';
import { useTranslation } from '@/hooks/use-translation';
import type { ReportFilterLists } from './types';
import type { ReportFilterState } from './use-report-filters';

export function ReportFilterPills({
    state: { values, setFilter, hasTextFilters },
    lists,
}: {
    state: ReportFilterState;
    lists: ReportFilterLists;
}) {
    const { t } = useTranslation();

    const choices = [
        {
            key: 'session_id',
            label: t('Sessions'),
            searchPlaceholder: t('Search sessions…'),
            options: namedOptions(lists.sessions),
        },
        {
            key: 'sport_id',
            label: t('Sports'),
            searchPlaceholder: t('Search sports…'),
            options: namedOptions(lists.sports),
        },
        {
            key: 'tier_id',
            label: t('Tiers'),
            searchPlaceholder: t('Search tiers…'),
            options: lists.tiers.map((tier) => ({
                value: String(tier.id),
                label: tier.label,
            })),
        },
        {
            key: 'unit_id',
            label: t('Units'),
            searchPlaceholder: t('Search units…'),
            options: namedOptions(lists.units),
        },
    ].filter(({ options }) => options.length > 0);

    const texts = [
        { key: 'member_name', label: t('Member name') },
        { key: 'pno', label: t('PNO') },
    ];

    return (
        <>
            {choices.map(({ key, ...choice }) => (
                <OptionFilterPill
                    key={key}
                    {...choice}
                    value={values[key]}
                    onChange={(value) => setFilter(key, value)}
                />
            ))}
            {hasTextFilters &&
                texts.map(({ key, label }) => (
                    <TextFilterPill
                        key={key}
                        label={label}
                        value={values[key] ?? ''}
                        placeholder={label}
                        onApply={(value) => setFilter(key, value)}
                    />
                ))}
        </>
    );
}
