import { Head, setLayoutProps } from '@inertiajs/react';
import { useState } from 'react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingPagination } from '@/components/listing-pagination';
import { AchievementDialog } from '@/components/reports/achievement-history/achievement-dialog';
import { AchievementFilterPills } from '@/components/reports/achievement-history/achievement-filter-pills';
import type { AchievementFilterLists } from '@/components/reports/achievement-history/achievement-filter-pills';
import { AchievementsTable } from '@/components/reports/achievement-history/achievements-table';
import type {
    AchievementPage,
    AchievementRow,
} from '@/components/reports/achievement-history/types';
import { useAchievementHistory } from '@/components/reports/achievement-history/use-achievement-history';
import type { AchievementFilterProps } from '@/components/reports/achievement-history/use-achievement-history';
import { LoadError } from '@/components/shared/load-error';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';

export default function AchievementHistory({
    data,
    ranks,
    filters,
    ...lists
}: AchievementFilterLists & {
    data: AchievementPage;
    ranks: RankOption[];
    filters: AchievementFilterProps;
}) {
    const { t } = useTranslation();
    const history = useAchievementHistory(filters, data);
    const { achievements } = history;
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
                resultCount={achievements?.total}
                footer={
                    achievements && (
                        <ListingPagination
                            paginator={achievements}
                            itemLabel={t('achievements')}
                            rowsPerPage={history.perPage}
                            onPageChange={history.openPage}
                            onRowsPerPageChange={history.changePerPage}
                        />
                    )
                }
            >
                {history.error && (
                    <LoadError className="rounded-xl border bg-card p-6" />
                )}
                {achievements && (
                    <AchievementsTable
                        rows={achievements.data}
                        firstSerial={achievements.from ?? 1}
                        ranks={ranks}
                        onOpen={setOpenedRow}
                    />
                )}
            </ListingLayout>

            <AchievementDialog
                row={openedRow}
                ranks={ranks}
                onClose={() => setOpenedRow(null)}
            />
        </>
    );
}
