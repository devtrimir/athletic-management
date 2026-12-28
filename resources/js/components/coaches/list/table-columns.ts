import {
    SELECT_COLUMN,
    SERIAL_COLUMN,
} from '@/components/data-table/table-columns';
import type { ColumnChoice } from '@/components/data-table/table-columns';

/** The same details as in the athletes list. Hidden at first, because the table is wide. */
export const DETAIL_COLUMNS = {
    full_name_en: { label: 'English name', hiddenByDefault: true },
    father_name: { label: "Father's name", hiddenByDefault: true },
    dob: { label: 'Date of birth', hiddenByDefault: true },
    home_district: { label: 'Home district', hiddenByDefault: true },
    address: { label: 'Address', hiddenByDefault: true },
    joining_date: { label: 'Joining date', hiddenByDefault: true },
    initial_rank: { label: 'Initial rank', hiddenByDefault: true },
    promotion_date: { label: 'Promotion date', hiddenByDefault: true },
    status: { label: 'Status', hiddenByDefault: true },
} satisfies ColumnChoice['columns'];

export type DetailColumnId = keyof typeof DETAIL_COLUMNS;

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
        ...DETAIL_COLUMNS,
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
        ...DETAIL_COLUMNS,
        sports: { label: 'Sports' },
        nis: { label: 'NIS' },
        posting: { label: 'Posting' },
    },
} satisfies ColumnChoice;
