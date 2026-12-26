import type { ExternalCoachingData } from '@/components/members/show/types';
import { PrintTable } from '@/components/print/profile/print-table';
import type { PrintColumn } from '@/components/print/profile/print-table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { printValue } from '@/lib/print-values';
import { DeferredPrintSection } from '../print-section';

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
    const { t } = useTranslation();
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
            title={t('External coaching assignments')}
            data="externalCoaching"
        >
            <PrintTable
                columns={columns}
                rows={assignments}
                emptyText={t('No external coaching assignments.')}
            />
        </DeferredPrintSection>
    );
}
