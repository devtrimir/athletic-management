import { Head, setLayoutProps } from '@inertiajs/react';
import { useState } from 'react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { AchievementDialog } from '@/components/reports/achievement-history/achievement-dialog';
import { AchievementFilterPills } from '@/components/reports/achievement-history/achievement-filter-pills';
import type { AchievementFilterLists } from '@/components/reports/achievement-history/achievement-filter-pills';
import { AchievementsTable } from '@/components/reports/achievement-history/achievements-table';
import type {
    AchievementHistoryData,
    AchievementRow,
} from '@/components/reports/achievement-history/types';
import { useAchievementHistory } from '@/components/reports/achievement-history/use-achievement-history';
import type { AchievementFilterProps } from '@/components/reports/achievement-history/use-achievement-history';
import { useTranslation } from '@/hooks/use-translation';

export default function AchievementHistory({
    data,
    ranks,
    filters,
    ...lists
}: AchievementHistoryData &
    AchievementFilterLists & { filters: AchievementFilterProps }) {
    const { t } = useTranslation();
    const history = useAchievementHistory(filters, { data, ranks });
    const [openedRow, setOpenedRow] = useState<AchievementRow | null>(null);

    setLayoutProps({
        breadcrumbs: [
            { title: t('Reports'), href: ReportController.index.url() },
            { title: t('Achievement History') },
        ],
    });

    return (
        <>
            <Head title={t('Achievement History')} />

            <ListingLayout
                title={t('Achievement History')}
                description={t('Medals won by members across tournaments.')}
                filters={
                    <AchievementFilterPills state={history} lists={lists} />
                }
                hasFilters={history.hasFilters}
                onClearFilters={history.clearAll}
                resultCount={history.rows.length}
            >
                <AchievementsTable
                    rows={history.rows}
                    ranks={history.ranks}
                    onOpen={setOpenedRow}
                />
            </ListingLayout>

            <AchievementDialog
                row={openedRow}
                ranks={history.ranks}
                onClose={() => setOpenedRow(null)}
            />
        </>
    );
}
