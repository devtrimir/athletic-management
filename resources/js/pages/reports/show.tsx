import { Head, setLayoutProps } from '@inertiajs/react';
import { Download } from 'lucide-react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ReportFilterPills } from '@/components/reports/show/report-filter-pills';
import { ReportTable } from '@/components/reports/show/report-table';
import type {
    ReportFilterLists,
    ReportMeta,
    ReportRow,
} from '@/components/reports/show/types';
import { useReportFilters } from '@/components/reports/show/use-report-filters';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

/** Page of every report that has no page of its own. */
export default function ReportShow({
    report,
    data,
    headings,
    filters,
    ...lists
}: ReportFilterLists & {
    report: ReportMeta;
    data: ReportRow[];
    headings: Record<string, string>;
    filters: Record<string, unknown>;
}) {
    const { t } = useTranslation();
    const filterState = useReportFilters(report.key, filters);
    const title =
        report.name ?? report.name_en ?? report.name_hi ?? t('Report');

    setLayoutProps({
        breadcrumbs: [
            { title: t('Reports'), href: ReportController.index.url() },
            { title },
        ],
    });

    return (
        <>
            <Head title={title} />

            <ListingLayout
                title={title}
                description={t(
                    'Review report records and apply filters to narrow the list.',
                )}
                actions={
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                            window.location.assign(filterState.exportUrl)
                        }
                    >
                        <Download className="mr-1.5 size-4" />
                        {t('Export')}
                    </Button>
                }
                filters={
                    <ReportFilterPills state={filterState} lists={lists} />
                }
                hasFilters={filterState.hasFilters}
                onClearFilters={filterState.clearAll}
                resultCount={data.length}
            >
                <ReportTable
                    reportKey={report.key}
                    rows={data}
                    headings={headings}
                />
            </ListingLayout>
        </>
    );
}
