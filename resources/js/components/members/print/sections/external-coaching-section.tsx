import type { ExternalCoachingData } from '@/components/members/show/types';
import { formatDate } from '@/lib/dates';
import { printValue } from '@/lib/print-values';
import { DeferredPrintSection } from '../print-section';
import { PrintTable } from '../print-table';
import type { PrintColumn } from '../print-table';
import { usePrintText } from '../use-print-text';

type Assignment = ExternalCoachingData['assignments'][number];

function assignmentPeriod({ start_date, end_date }: Assignment): string {
    const dates = [formatDate(start_date), formatDate(end_date)];

    return dates.filter(Boolean).join(' - ') || '-';
}

export function ExternalCoachingSection({
    assignments,
}: {
    assignments: Assignment[];
}) {
    const { t, text } = usePrintText();
    const columns: PrintColumn<Assignment>[] = [
        { label: 'Period', value: assignmentPeriod },
        { label: 'Coach', value: (row) => row.external_coach?.name ?? '-' },
        {
            label: 'Training venue',
            value: (row) => row.training_venue?.name ?? '-',
        },
        { label: 'Sport', value: (row) => row.sport?.name ?? '-' },
        { label: 'Status', value: (row) => printValue(row.status, t) ?? '-' },
    ];

    return (
        <DeferredPrintSection
            title={text('External coaching assignments')}
            data="externalCoaching"
        >
            <PrintTable
                columns={columns}
                rows={assignments}
                emptyText={text('No external coaching assignments.')}
            />
        </DeferredPrintSection>
    );
}
