import { ListingTabs } from '@/components/data-table/listing-tabs';
import { useTranslation } from '@/hooks/use-translation';
import { MISSING_DETAILS, STRENGTH } from './types';
import type { ReportFilterState } from './use-report-filters';

/** What the rows of a report are, with the text of the tab. */
const GROUPINGS: Record<string, Record<string, string>> = {
    [STRENGTH]: {
        posting: 'Posting',
        sport: 'Sport',
        team: 'Team',
        rank: 'Rank',
        home_district: 'Home district',
    },
    [MISSING_DETAILS]: {
        athletes: 'Athletes',
        coaches: 'Coaches',
        teams: 'Teams',
    },
};

export function ReportTabs({
    reportKey,
    state,
}: {
    reportKey: string;
    state: ReportFilterState;
}) {
    const { t } = useTranslation();
    const groupings = GROUPINGS[reportKey];

    if (!groupings) {
        return null;
    }

    return (
        <ListingTabs
            value={state.values.group_by}
            tabs={Object.entries(groupings).map(([value, label]) => ({
                value,
                label: t(label),
                // Each tab has its own details, so that filter does not carry over.
                href: state.pageUrl({ group_by: value, detail: undefined }),
            }))}
        />
    );
}
