import { ListingTabs } from '@/components/data-table/listing-tabs';
import { useTranslation } from '@/hooks/use-translation';
import type { ReportFilterState } from './use-report-filters';

/** Tabs that choose what the rows of a report are. */
export function ReportTabs({
    groupings,
    state,
}: {
    /** Text of each tab by its value. */
    groupings: Record<string, string>;
    state: ReportFilterState;
}) {
    const { t } = useTranslation();

    return (
        <ListingTabs
            value={state.values.group_by}
            tabs={Object.entries(groupings).map(([value, label]) => ({
                value,
                label: t(label),
                // These filters belong to one tab, so they do not carry over.
                href: state.pageUrl({
                    group_by: value,
                    detail: undefined,
                    status: undefined,
                }),
            }))}
        />
    );
}
