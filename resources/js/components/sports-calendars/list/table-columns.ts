import type { ColumnChoice } from '@/components/data-table/table-columns';

export const CALENDARS_TABLE = {
    name: 'sports-calendars',
    columns: {
        sno: { label: 'S.No.', required: true },
        year: { label: 'Year' },
        competition: { label: 'Competition', required: true },
        month: { label: 'Inter-unit / District competition month' },
        annual_month: { label: 'UP Police annual competition month' },
        venue: { label: 'Proposed venue' },
        report: { label: 'Report status' },
        actions: { label: 'Actions', required: true },
    },
} satisfies ColumnChoice;
