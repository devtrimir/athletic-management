import { ACTIONS_COLUMN } from '@/components/data-table/table-columns';
import type { ColumnChoice } from '@/components/data-table/table-columns';

export const PERFORMANCE_UPDATES_TABLE = {
    name: 'external-coach-performance-updates',
    columns: {
        sno: { label: 'S.No.', required: true },
        date: { label: 'Date', required: true },
        member: { label: 'Member', required: true },
        coach: { label: 'External coach' },
        sport: { label: 'Sport' },
        score: { label: 'Score' },
        level: { label: 'Level' },
        review_status: { label: 'Review status' },
        actions: { ...ACTIONS_COLUMN, label: 'Action' },
    },
} satisfies ColumnChoice;
