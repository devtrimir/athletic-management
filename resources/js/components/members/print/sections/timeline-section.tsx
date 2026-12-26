import { PrintTable } from '@/components/print/profile/print-table';
import type { PrintColumn } from '@/components/print/profile/print-table';
import { fieldLabel } from '@/components/shared/change-log/humanize';
import { useTranslation } from '@/hooks/use-translation';
import { printValue } from '@/lib/print-values';
import { DeferredPrintSection } from '../print-section';
import { timelineTime, timelineValue } from '../timeline-text';
import type { PrintAuditEntry } from '../types';

type TimelineRow = {
    id: string;
    entry: PrintAuditEntry;
    change?: PrintAuditEntry['changes'][number];
};

/** One row per changed field, or a single row for an entry without field changes. */
function timelineRows(entry: PrintAuditEntry): TimelineRow[] {
    if (entry.changes.length === 0) {
        return [{ id: `${entry.id}-entry`, entry }];
    }

    return entry.changes.map((change) => ({
        id: `${entry.id}-${change.field}`,
        entry,
        change,
    }));
}

export function TimelineSection({ entries }: { entries: PrintAuditEntry[] }) {
    const { t } = useTranslation();
    const rows = entries
        .filter((entry) => entry.subject !== 'Alias')
        .flatMap(timelineRows);
    const columns: PrintColumn<TimelineRow>[] = [
        {
            label: 'Subject',
            value: ({ entry }) => fieldLabel(entry.subject || 'Other', t),
        },
        { label: 'Action', value: ({ entry }) => printValue(entry.action, t) },
        { label: 'Date', value: ({ entry }) => timelineTime(entry.at) },
        {
            label: 'Field',
            value: ({ change }) => change && fieldLabel(change.field, t),
        },
        {
            label: 'Old value',
            value: ({ change }) =>
                change && timelineValue(change.field, change.old, t),
        },
        {
            label: 'New value',
            value: ({ change }) =>
                change && timelineValue(change.field, change.new, t),
        },
    ];

    return (
        <DeferredPrintSection title={t('Record timeline')} data="auditLog">
            <PrintTable
                columns={columns}
                rows={rows}
                emptyText={t('No timeline entries.')}
            />
        </DeferredPrintSection>
    );
}
