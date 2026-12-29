import { PrintSection } from '@/components/print/profile/print-section';
import { PrintTable } from '@/components/print/profile/print-table';
import type { PrintColumn } from '@/components/print/profile/print-table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { serialColumn } from './serial-column';
import type { PrintAssignment } from './types';

export function TeamsSection({
    assignments,
}: {
    assignments: PrintAssignment[];
}) {
    const { t } = useTranslation();
    const columns: PrintColumn<PrintAssignment>[] = [
        serialColumn(),
        { label: 'Team', value: (row) => row.team?.name },
        {
            label: 'Session',
            value: (row) => row.team?.session?.name,
            hideWhenEmpty: true,
        },
        {
            label: 'Assigned at',
            value: (row) => formatDate(row.assigned_at),
            hideWhenEmpty: true,
        },
        {
            label: 'Removed at',
            value: (row) => formatDate(row.removed_at),
            hideWhenEmpty: true,
        },
        {
            label: 'Status',
            value: (row) => (row.is_current ? t('Current') : t('Past')),
        },
        {
            label: 'Reason',
            value: (row) => row.removal_reason ?? row.assignment_reason,
            hideWhenEmpty: true,
        },
    ];

    return (
        <PrintSection title={t('Team assignments')}>
            <PrintTable
                columns={columns}
                rows={assignments}
                emptyText={t('No teams assigned yet.')}
            />
        </PrintSection>
    );
}
