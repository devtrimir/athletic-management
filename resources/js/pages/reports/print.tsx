import { Head } from '@inertiajs/react';
import { ColumnsPrint } from '@/components/print/columns-print';
import { reportPrintColumns } from '@/components/reports/show/print-columns';
import type { ReportTableData } from '@/components/reports/show/types';
import { useTranslation } from '@/hooks/use-translation';

/** Print of every report on the shared page. */
export default function ReportPrint({
    title,
    table,
    chosenColumns,
    filterLines,
    printedAt,
}: {
    title: string;
    table: ReportTableData;
    /** Keys of the columns that were on the page. */
    chosenColumns: string[];
    filterLines: string[];
    printedAt: string;
}) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={title} />
            <ColumnsPrint
                title={title}
                printedAt={printedAt}
                info={filterLines}
                rows={table.rows}
                sectionOf={(row) => row.section}
                spanOf={(row, columnKey) => row.spans[columnKey]}
                totals={
                    table.totals && {
                        id: 0,
                        number: 0,
                        section: null,
                        member_id: null,
                        is_coach: false,
                        group: null,
                        medal: null,
                        spans: {},
                        cells: table.totals,
                    }
                }
                columns={reportPrintColumns(table.columns, chosenColumns)}
                emptyText={t('No data found')}
            />
        </>
    );
}
