import { ListingTabs } from '@/components/data-table/listing-tabs';
import { useTranslation } from '@/hooks/use-translation';
import type { MembersIndexProps } from './types';
import type { MemberFiltersState } from './use-member-filters';

const STATUS_TABS = [
    { value: 'active', label: 'Active members' },
    { value: 'inactive', label: 'Inactive members' },
    { value: 'archived', label: 'Archived members' },
] as const;

export function StatusTabs({
    statusScope,
    statusScopeUrl,
    counts,
}: Pick<MemberFiltersState, 'statusScope' | 'statusScopeUrl'> & {
    counts: MembersIndexProps['statusCounts'];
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
