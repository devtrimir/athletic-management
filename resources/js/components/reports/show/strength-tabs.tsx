import { ListingTabs } from '@/components/data-table/listing-tabs';
import { useTranslation } from '@/hooks/use-translation';
import type { ReportFilterState } from './use-report-filters';

/** What the Strength Report counts the athletes by, with its text. */
const GROUPINGS = {
    posting: 'Posting',
    sport: 'Sport',
    team: 'Team',
    rank: 'Rank',
    home_district: 'Home district',
};

export function StrengthTabs({ state }: { state: ReportFilterState }) {
    const { t } = useTranslation();

    return (
        <ListingTabs
            value={state.values.group_by}
            tabs={Object.entries(GROUPINGS).map(([value, label]) => ({
                value,
                label: t(label),
                href: state.pageUrl({ group_by: value }),
            }))}
        />
    );
}
