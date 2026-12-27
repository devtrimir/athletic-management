import { Head } from '@inertiajs/react';
import { PRINT_COLUMNS } from '@/components/external-coaching/assignment/print/print-columns';
import type { AssignmentsPrintProps } from '@/components/external-coaching/assignment/print/types';
import { ColumnsPrint } from '@/components/print/columns-print';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';

export default function ExternalCoachingAssignmentsPrint({
    assignments,
    filters,
    sportName,
    printedAt,
}: AssignmentsPrintProps) {
    const { t } = useTranslation();
    const title = t('External coaching assignments');

    return (
        <>
            <Head title={title} />
            <ColumnsPrint
                title={title}
                printedAt={printedAt}
                info={[
                    filters.status
                        ? `${t('Status')}: ${t(filters.status)}`
                        : null,
                    sportName ? `${t('Sport')}: ${sportName}` : null,
                    filters.memberQuery
                        ? `${t('Member')}: ${filters.memberQuery}`
                        : null,
                    filters.coachQuery
                        ? `${t('Coach')}: ${filters.coachQuery}`
                        : null,
                    filters.startDateFrom || filters.startDateTo
                        ? `${t('Start date')}: ${formatDate(filters.startDateFrom, '…')} – ${formatDate(filters.startDateTo, '…')}`
                        : null,
                ]}
                rows={assignments}
                columns={PRINT_COLUMNS}
                emptyText={t('No external coaching assignments found.')}
            />
        </>
    );
}
