import { ListingTabs } from '@/components/data-table/listing-tabs';
import { useTranslation } from '@/hooks/use-translation';
import type { TeamFiltersState } from './use-team-filters';

export function StatusTabs({
    filters,
    statusUrl,
}: Pick<TeamFiltersState, 'filters' | 'statusUrl'>) {
    const { t } = useTranslation();

    return (
        <ListingTabs
            value={filters.is_active === '0' ? 'inactive' : 'active'}
            tabs={[
                {
                    value: 'active',
                    label: t('Active teams'),
                    href: statusUrl(undefined),
                },
                {
                    value: 'inactive',
                    label: t('Inactive teams'),
                    href: statusUrl('0'),
                },
            ]}
        />
    );
}
