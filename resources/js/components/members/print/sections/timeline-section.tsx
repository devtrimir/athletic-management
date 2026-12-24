import { printValue } from '@/lib/print-values';
import { DeferredPrintSection } from '../print-section';
import { PrintTable } from '../print-table';
import type { PrintColumn } from '../print-table';
import {
    timelineField,
    timelineSubject,
    timelineTime,
    timelineValue,
} from '../timeline-text';
import type { PrintAuditEntry } from '../types';
import { usePrintText } from '../use-print-text';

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
    const { t, text, locale } = usePrintText();
    const rows = entries
        .filter((entry) => entry.subject !== 'Alias')
        .flatMap(timelineRows);
    const columns: PrintColumn<TimelineRow>[] = [
        {
            label: 'Subject',
            value: ({ entry }) => timelineSubject(entry.subject, locale),
        },
        { label: 'Action', value: ({ entry }) => printValue(entry.action, t) },
        { label: 'Date', value: ({ entry }) => timelineTime(entry.at) },
        {
            label: 'Field',
            value: ({ change }) =>
                change && timelineField(change.field, locale, t),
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
        <DeferredPrintSection title={text('Record timeline')} data="auditLog">
            <PrintTable
                columns={columns}
                rows={rows}
                emptyText={text('No timeline entries.')}
            />
        </DeferredPrintSection>
    );
}
