import { Head, router, setLayoutProps, usePage } from '@inertiajs/react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingPagination } from '@/components/listing-pagination';
import type { MemberOption } from '@/components/member-picker';
import { PointsUpdatesListener } from '@/components/points/points-updates-listener';
import { DrilldownDialog } from '@/components/reports/player-performance/drilldown-dialog';
import { MemberDetailDialog } from '@/components/reports/player-performance/member-detail-dialog';
import { RankingFilterPills } from '@/components/reports/player-performance/ranking-filter-pills';
import type { RankingFilterLists } from '@/components/reports/player-performance/ranking-filter-pills';
import { useRankingDialogs } from '@/components/reports/player-performance/use-ranking-dialogs';
import { useRankingFilters } from '@/components/reports/player-performance/use-ranking-filters';
import type { RankingFilterProps } from '@/components/reports/player-performance/use-ranking-filters';
import { reportColumnChoice } from '@/components/reports/show/column-choice';
import { OutputButtons } from '@/components/reports/show/output-buttons';
import { ReportTable } from '@/components/reports/show/report-table';
import type {
    ReportMeta,
    ReportTableData,
} from '@/components/reports/show/types';
import { useReportSearch } from '@/components/reports/use-report-search';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';

export default function PlayerPerformanceRanking({
    report,
    table,
    filters: filterProps,
    selected_members: selectedMembers,
    ranks,
    ...lists
}: RankingFilterLists & {
    report: ReportMeta;
    table: ReportTableData;
    filters: RankingFilterProps;
    selected_members: MemberOption[];
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const organizationId = usePage().props.auth.user?.organization_id;
    const filters = useRankingFilters(report.key, filterProps, selectedMembers);
    const dialogs = useRankingDialogs(report.key, filters.query);
    const columnChoice = reportColumnChoice(report.key, table.columns);
    const search = useReportSearch(filters.filters.member_name, (text) =>
        filters.apply({ member_name: text }),
    );

    setLayoutProps({
        breadcrumbs: [
            { title: t('Reports'), href: ReportController.index().url },
            { title: report.name },
        ],
    });

    return (
        <>
            <Head title={report.name} />

            {organizationId && (
                <PointsUpdatesListener
                    organizationId={organizationId}
                    onFinished={() => router.reload()}
                />
            )}

            <ListingLayout
                title={report.name}
                description={t(
                    'Review ranked player performance across points, medals, participation, and awards.',
                )}
                search={search}
                columnChoice={columnChoice}
                actions={
                    <OutputButtons
                        columnChoice={columnChoice}
                        filterState={filters}
                    />
                }
                filters={<RankingFilterPills state={filters} lists={lists} />}
                hasFilters={filters.hasFilters}
                onClearFilters={filters.clearAll}
                footer={
                    table.pagination && (
                        <ListingPagination
                            paginator={table.pagination}
                            rowsPerPage={table.pagination.per_page}
                            itemLabel={t('players')}
                        />
                    )
                }
            >
                <ReportTable
                    table={table}
                    onOpenCount={dialogs.openCount}
                    onOpenMember={dialogs.openMember}
                    onOpenSection={dialogs.openSection}
                />
            </ListingLayout>

            <MemberDetailDialog {...dialogs.memberDialog} ranks={ranks} />
            <DrilldownDialog {...dialogs.resultsDialog} />
        </>
    );
}
