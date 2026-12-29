import { PrintTable } from '@/components/print/profile/print-table';
import type { PrintColumn } from '@/components/print/profile/print-table';
import type { StatusEntry } from '@/components/shared/status-history-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { statusLabel } from '@/lib/service-status';
import { DeferredPrintSection } from '../print-section';

export function StatusSection({ entries }: { entries: StatusEntry[] }) {
    const { t } = useTranslation();
    const columns: PrintColumn<StatusEntry>[] = [
        { label: 'Status', value: (row) => statusLabel(row.status, t) },
        { label: 'Effective on', value: (row) => formatDate(row.effective_on) },
        { label: 'Reason', value: (row) => row.reason, hideWhenEmpty: true },
        {
            label: 'Recorded by',
            value: (row) => row.recorded_by_name,
            hideWhenEmpty: true,
        },
    ];

    return (
        <DeferredPrintSection
            title={t('Status history')}
            data="statusHistory"
            fallback={
                <div className="space-y-2">
                    {[1, 2, 3].map((n) => (
                        <Skeleton key={n} className="h-10 w-full" />
                    ))}
                </div>
            }
        >
            <PrintTable
                columns={columns}
                rows={entries}
                emptyText={t('No status records.')}
            />
        </DeferredPrintSection>
    );
}
