import { ListingTabs } from '@/components/data-table/listing-tabs';
import { useTranslation } from '@/hooks/use-translation';
import type { CoachStatusScope } from './types';
import type { CoachFiltersState } from './use-coach-filters';

const STATUS_TABS = [
    { value: 'active', label: 'Active coaches' },
    { value: 'inactive', label: 'Inactive coaches' },
    { value: 'player_coaches', label: 'Player-Coaches' },
] as const;

export function StatusTabs({
    statusScope,
    statusScopeUrl,
    counts,
}: Pick<CoachFiltersState, 'statusScope' | 'statusScopeUrl'> & {
    counts: Record<CoachStatusScope, number>;
}) {
    const { t } = useTranslation();

    return (
        <ListingTabs
            value={statusScope}
            tabs={STATUS_TABS.map(({ value, label }) => ({
                value,
                label: t(label),
                count: counts[value],
                href: statusScopeUrl(value),
            }))}
        />
    );
}
