import { Head, router, setLayoutProps } from '@inertiajs/react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingPagination } from '@/components/listing-pagination';
import { ReportChart } from '@/components/reports/report-chart';
import { ReportViewTabs } from '@/components/reports/report-view-tabs';
import { reportColumnChoice } from '@/components/reports/show/column-choice';
import { LevelNumbers } from '@/components/reports/show/level-numbers';
import { OutputButtons } from '@/components/reports/show/output-buttons';
import { REPORT_CHARTS } from '@/components/reports/show/report-charts';
import { ReportFilterPills } from '@/components/reports/show/report-filter-pills';
import { REPORT_GROUPINGS } from '@/components/reports/show/report-groupings';
import { ReportTable } from '@/components/reports/show/report-table';
import { ReportTabs } from '@/components/reports/show/report-tabs';
import { StrengthBackButton } from '@/components/reports/show/strength-back-button';
import {
    strengthAthletesUrl,
    strengthReportUrl,
} from '@/components/reports/show/strength-urls';
import { STRENGTH, STRENGTH_ATHLETES } from '@/components/reports/show/types';
import type {
    ReportFilterLists,
    ReportMeta,
    ReportTableData,
} from '@/components/reports/show/types';
import { useRememberStrengthUrl } from '@/components/reports/show/use-remember-strength-url';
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
    const groupings = REPORT_GROUPINGS[report.key];
    const chart = REPORT_CHARTS[report.key];
    const columnChoice = reportColumnChoice(report.key, table.columns);

    useRememberStrengthUrl(report.key);

    const search = useReportSearch(filterState.values.member_name, (text) =>
        filterState.apply({ member_name: text }),
    );

    const reportTable = (
        <ReportTable
            table={table}
            onOpenCount={(column, row) =>
                router.visit(
                    strengthAthletesUrl(
                        filterState.values,
                        column.key,
                        row?.group,
                    ),
                )
            }
        />
    );

    // The names of one number have no tabs, but a way back to the numbers.
    const tabs =
        report.key === STRENGTH_ATHLETES ? (
            <StrengthBackButton groupBy={filterState.values.group_by} />
        ) : (
            groupings && (
                <ReportTabs groupings={groupings} state={filterState} />
            )
        );

    setLayoutProps({
        breadcrumbs: [
            { title: t('Reports'), href: ReportController.index.url() },
            ...(report.key === STRENGTH_ATHLETES
                ? [
                      {
                          title: t('Strength Report'),
                          href: strengthReportUrl(filterState.values.group_by),
                      },
                  ]
                : []),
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
                tabs={tabs}
                filters={
                    <ReportFilterPills state={filterState} lists={lists} />
                }
                hasFilters={filterState.hasFilters}
                onClearFilters={filterState.clearAll}
                banner={
                    report.key === STRENGTH && (
                        <LevelNumbers
                            levels={lists.levels}
                            totals={table.totals}
                            filters={filterState.values}
                        />
                    )
                }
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
        </>
    );
}
