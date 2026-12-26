import {
    SELECT_COLUMN,
    SERIAL_COLUMN,
} from '@/components/data-table/table-columns';
import type { ColumnChoice } from '@/components/data-table/table-columns';

/** Grouped by team, so the team always stays. */
export const ACTIVE_COACHES_TABLE = {
    name: 'coaches-active',
    columns: {
        select: SELECT_COLUMN,
        sno: SERIAL_COLUMN,
        sport: { label: 'Sport', width: 120, pinned: 'left' },
        team: { label: 'Team', pinned: 'left', required: true },
        full_name: { label: 'Coach', required: true },
        pno: { label: 'PNO' },
        mobile: { label: 'Mobile' },
        email: { label: 'Email', hiddenByDefault: true },
        gender: { label: 'Gender', hiddenByDefault: true },
        blood_group: { label: 'Blood group', hiddenByDefault: true },
        role: { label: 'Role' },
        nis: { label: 'NIS info' },
        posting: { label: 'Posting' },
    },
} satisfies ColumnChoice;

export const INACTIVE_COACHES_TABLE = {
    name: 'coaches-inactive',
    columns: {
        select: SELECT_COLUMN,
        sno: SERIAL_COLUMN,
        full_name: { label: 'Coach', pinned: 'left', required: true },
        pno: { label: 'PNO' },
        mobile: { label: 'Mobile' },
        email: { label: 'Email' },
        gender: { label: 'Gender' },
        blood_group: { label: 'Blood' },
        sports: { label: 'Sports' },
        nis: { label: 'NIS' },
        status: { label: 'Status', hiddenByDefault: true },
        posting: { label: 'Posting' },
    },
} satisfies ColumnChoice;
