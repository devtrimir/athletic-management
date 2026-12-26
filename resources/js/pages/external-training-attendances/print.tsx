import { Head } from '@inertiajs/react';
import { printColumns } from '@/components/external-coaching/attendance/print/print-columns';
import type { PrintedAttendance } from '@/components/external-coaching/attendance/print/print-columns';
import { ColumnsPrint } from '@/components/print/columns-print';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { attendanceReviewLabel } from '@/lib/external-coaching';

type Filters = {
    q: string | null;
    date_from: string | null;
    date_to: string | null;
    attendance_status: string | null;
    geo_status: string | null;
    review_status: string | null;
    selected: number;
};

export default function ExternalTrainingAttendancesPrint({
    attendances,
    columns,
    filters,
    printedAt,
}: {
    attendances: PrintedAttendance[];
    /** Keys of the columns chosen in the dialog of the list. */
    columns: string[];
    filters: Filters;
    printedAt: string;
}) {
    const { t } = useTranslation();
    const title = t('External training attendance');

    return (
        <>
            <Head title={title} />
            <ColumnsPrint
                title={title}
                printedAt={printedAt}
                info={[
                    filters.selected > 0
                        ? `${t('Selected rows')}: ${filters.selected}`
                        : null,
                    filters.attendance_status
                        ? `${t('Attendance')}: ${t(filters.attendance_status)}`
                        : null,
                    filters.geo_status
                        ? `${t('Geo status')}: ${t(filters.geo_status)}`
                        : null,
                    filters.review_status
                        ? `${t('Review status')}: ${attendanceReviewLabel(filters.review_status, t)}`
                        : null,
                    filters.q ? `${t('Search')}: ${filters.q}` : null,
                    filters.date_from || filters.date_to
                        ? `${t('Date')}: ${formatDate(filters.date_from, '…')} – ${formatDate(filters.date_to, '…')}`
                        : null,
                ]}
                rows={attendances}
                columns={printColumns(columns)}
                emptyText={t('No attendance records found.')}
            />
        </>
    );
}
