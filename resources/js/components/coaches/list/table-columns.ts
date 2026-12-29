import {
    SELECT_COLUMN,
    SERIAL_COLUMN,
} from '@/components/data-table/table-columns';
import type { ColumnChoice } from '@/components/data-table/table-columns';

/** The same details as in the athletes list. Hidden at first, because the table is wide. */
export const DETAIL_COLUMNS = {
    full_name_en: {
        label: 'English name',
        hiddenByDefault: true,
        align: 'left',
    },
    father_name: {
        label: "Father's name",
        hiddenByDefault: true,
        align: 'left',
    },
    dob: { label: 'Date of birth', hiddenByDefault: true },
    home_district: {
        label: 'Home district',
        hiddenByDefault: true,
        align: 'left',
    },
    address: { label: 'Address', hiddenByDefault: true, align: 'left' },
    joining_date: { label: 'Joining date', hiddenByDefault: true },
    initial_rank: {
        label: 'Initial rank',
        hiddenByDefault: true,
        align: 'left',
    },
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
        sport: { label: 'Sport', width: 120, pinned: 'left', align: 'left' },
        team: { label: 'Team', pinned: 'left', required: true, align: 'left' },
        full_name: { label: 'Coach', required: true, align: 'left' },
        pno: { label: 'PNO' },
        mobile: { label: 'Mobile' },
        email: { label: 'Email', hiddenByDefault: true, align: 'left' },
        gender: { label: 'Gender', hiddenByDefault: true },
        blood_group: { label: 'Blood group', hiddenByDefault: true },
        ...DETAIL_COLUMNS,
        role: { label: 'Role', align: 'left' },
        nis: { label: 'NIS info', align: 'left' },
        posting: { label: 'Posting', align: 'left' },
    },
} satisfies ColumnChoice;

export const INACTIVE_COACHES_TABLE = {
    name: 'coaches-inactive',
    columns: {
        select: SELECT_COLUMN,
        sno: SERIAL_COLUMN,
        full_name: {
            label: 'Coach',
            pinned: 'left',
            required: true,
            align: 'left',
        },
        pno: { label: 'PNO' },
        mobile: { label: 'Mobile' },
        email: { label: 'Email', align: 'left' },
        gender: { label: 'Gender' },
        blood_group: { label: 'Blood' },
        ...DETAIL_COLUMNS,
        sports: { label: 'Sports', align: 'left' },
        nis: { label: 'NIS', align: 'left' },
        posting: { label: 'Posting', align: 'left' },
    },
} satisfies ColumnChoice;
