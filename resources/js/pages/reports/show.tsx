import { Head, setLayoutProps } from '@inertiajs/react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingPagination } from '@/components/listing-pagination';
import { ReportChart } from '@/components/reports/report-chart';
import { ReportViewTabs } from '@/components/reports/report-view-tabs';
import { AthletesDialog } from '@/components/reports/show/athletes-dialog';
import { reportColumnChoice } from '@/components/reports/show/column-choice';
import { OutputButtons } from '@/components/reports/show/output-buttons';
import { REPORT_CHARTS } from '@/components/reports/show/report-charts';
import { ReportFilterPills } from '@/components/reports/show/report-filter-pills';
import { REPORT_GROUPINGS } from '@/components/reports/show/report-groupings';
import { ReportTable } from '@/components/reports/show/report-table';
import { ReportTabs } from '@/components/reports/show/report-tabs';
import type {
    ReportFilterLists,
    ReportMeta,
    ReportTableData,
} from '@/components/reports/show/types';
import { useAthletesDialog } from '@/components/reports/show/use-athletes-dialog';
import { useReportFilters } from '@/components/reports/show/use-report-filters';
import { useReportSearch } from '@/components/reports/use-report-search';
import { useTranslation } from '@/hooks/use-translation';

/** Page of every report that has no page of its own. */
export default function ReportShow({
    report,
    table,
    filters,
    ...lists
}: ReportFilterLists & {
    report: ReportMeta;
    table: ReportTableData;
    filters: Record<string, unknown>;
}) {
    const { t } = useTranslation();
    const filterState = useReportFilters(report.key, filters);
    const { openAthletes, dialog } = useAthletesDialog(filterState.values);
    const groupings = REPORT_GROUPINGS[report.key];
    const chart = REPORT_CHARTS[report.key];
    const columnChoice = reportColumnChoice(report.key, table.columns);

    const search = useReportSearch(filterState.values.member_name, (text) =>
        filterState.apply({ member_name: text }),
    );

    const reportTable = (
        <ReportTable table={table} onOpenCount={openAthletes} />
    );

    setLayoutProps({
        breadcrumbs: [
            { title: t('Reports'), href: ReportController.index.url() },
            { title: report.name },
        ],
    });

    return (
        <>
            <Head title={report.name} />

            <ListingLayout
                title={report.name}
                description={t(
                    'Review report records and apply filters to narrow the list.',
                )}
                search={
                    filterState.hasFilter('member_name') ? search : undefined
                }
                columnChoice={columnChoice}
                actions={
                    <OutputButtons
                        columnChoice={columnChoice}
                        filterState={filterState}
                    />
                }
                tabs={
                    groupings && (
                        <ReportTabs groupings={groupings} state={filterState} />
                    )
                }
                filters={
                    <ReportFilterPills state={filterState} lists={lists} />
                }
                hasFilters={filterState.hasFilters}
                onClearFilters={filterState.clearAll}
                resultCount={table.pagination?.total ?? table.rows.length}
                footer={
                    table.pagination && (
                        <ListingPagination
                            paginator={table.pagination}
                            rowsPerPage={table.pagination.per_page}
                        />
                    )
                }
            >
                {chart ? (
                    <ReportViewTabs
                        graph={
                            <ReportChart
                                definition={chart}
                                rows={table.rows.map(({ cells }) => ({
                                    ...cells,
                                    name: String(cells.name),
                                }))}
                            />
                        }
                    >
                        {reportTable}
                    </ReportViewTabs>
                ) : (
                    reportTable
                )}
            </ListingLayout>

            <AthletesDialog {...dialog} />
        </>
    );
}
