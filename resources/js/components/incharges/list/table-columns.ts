import {
    ACTIONS_COLUMN,
    SERIAL_COLUMN,
} from '@/components/data-table/table-columns';
import type { ColumnChoice } from '@/components/data-table/table-columns';

const PERSONAL = 'Personal information';
const SERVICE = 'Service information';
const TEAM = 'Team';

/** One table row per team, so the serial number and name of the team always stay. */
const TEAM_COLUMNS = {
    team_sno: { label: 'S.No.', required: true },
    team: { label: 'Team', required: true },
    sport: { label: 'Sport', group: TEAM, hiddenByDefault: true },
    session: { label: 'Session', group: TEAM },
    location: { label: 'Location', group: TEAM },
    assigned_at: { label: 'Assigned at', group: TEAM },
} satisfies ColumnChoice['columns'];

/** The same details as in the athletes list. Hidden at first, because the teams need the space. */
const DETAIL_COLUMNS = {
    full_name_en: {
        label: 'English name',
        group: PERSONAL,
        hiddenByDefault: true,
    },
    mobile: { label: 'Mobile', group: PERSONAL, hiddenByDefault: true },
    email: { label: 'Email', group: PERSONAL, hiddenByDefault: true },
    father_name: {
        label: "Father's name",
        group: PERSONAL,
        hiddenByDefault: true,
    },
    dob: { label: 'Date of birth', group: PERSONAL, hiddenByDefault: true },
    blood_group: {
        label: 'Blood group',
        group: PERSONAL,
        hiddenByDefault: true,
    },
    gender: { label: 'Gender', group: PERSONAL, hiddenByDefault: true },
    home_district: {
        label: 'Home district',
        group: PERSONAL,
        hiddenByDefault: true,
    },
    address: { label: 'Address', group: PERSONAL, hiddenByDefault: true },
    joining_date: {
        label: 'Joining date',
        group: SERVICE,
        hiddenByDefault: true,
    },
    initial_rank: {
        label: 'Initial rank',
        group: SERVICE,
        hiddenByDefault: true,
    },
    promotion_date: {
        label: 'Promotion date',
        group: SERVICE,
        hiddenByDefault: true,
    },
    status: { label: 'Status', group: SERVICE, hiddenByDefault: true },
    posting: { label: 'Posting', group: SERVICE, hiddenByDefault: true },
} satisfies ColumnChoice['columns'];

export type DetailColumnId = keyof typeof DETAIL_COLUMNS;

export const TEAM_COLUMN_IDS = Object.keys(TEAM_COLUMNS);

export const INCHARGES_TABLE = {
    name: 'incharges',
    columns: {
        sno: SERIAL_COLUMN,
        photo: { label: 'Photo', group: PERSONAL, width: 60, pinned: 'left' },
        name: { label: 'Name', pinned: 'left', required: true },
        pno: { label: 'PNO', group: SERVICE },
        rank: { label: 'Rank', group: SERVICE },
        ...DETAIL_COLUMNS,
        ...TEAM_COLUMNS,
        actions: ACTIONS_COLUMN,
    },
} satisfies ColumnChoice;
