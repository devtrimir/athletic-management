import type { ColumnChoice } from '@/components/data-table/table-columns';

export const AUDIT_LOGS_TABLE = {
    name: 'audit-logs',
    columns: {
        /** The arrow that opens an entry. */
        toggle: { label: '', required: true },
        sno: { label: 'S.No.', required: true },
        when: { label: 'When', required: true },
        actor: { label: 'Actor' },
        action: { label: 'Action' },
        record: { label: 'Record' },
        source: { label: 'Source' },
        ip_address: { label: 'IP address' },
        request: { label: 'Request' },
    },
} satisfies ColumnChoice;
