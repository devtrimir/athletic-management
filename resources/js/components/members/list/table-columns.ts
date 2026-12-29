import {
    ACTIONS_COLUMN,
    SELECT_COLUMN,
    SERIAL_COLUMN,
} from '@/components/data-table/table-columns';
import type {
    ColumnChoice,
    ListingColumns,
} from '@/components/data-table/table-columns';

const PERSONAL = 'Personal information';
const SERVICE = 'Service information';
const SPORT = 'Sport details';

/** Columns of the members list, in the order of the table. */
export const MEMBER_COLUMNS = {
    select: SELECT_COLUMN,
    sno: SERIAL_COLUMN,
    photo: { label: 'Photo', group: PERSONAL, width: 60, pinned: 'left' },
    name: { label: 'Name', pinned: 'left', required: true },
    pno: { label: 'PNO', group: SERVICE },
    member_code: {
        label: 'Member code',
        group: SERVICE,
        hiddenByDefault: true,
    },
    full_name_normalized: {
        label: 'English name',
        group: PERSONAL,
        hiddenByDefault: true,
    },
    father_name: {
        label: "Father's name",
        group: PERSONAL,
        hiddenByDefault: true,
    },
    mobile: { label: 'Mobile', group: PERSONAL, hiddenByDefault: true },
    email: { label: 'Email', group: PERSONAL, hiddenByDefault: true },
    dob: { label: 'Date of birth', group: PERSONAL, hiddenByDefault: true },
    blood_group: { label: 'Blood group', group: PERSONAL },
    gender: { label: 'Gender', group: PERSONAL },
    caste: { label: 'Caste', group: PERSONAL, hiddenByDefault: true },
    playable_sports: { label: 'Playable sports', group: SPORT },
    category: { label: 'Category', group: SPORT },
    level: { label: 'Level', group: SPORT },
    team: { label: 'Team', group: SPORT, hiddenByDefault: true },
    team_since: { label: 'Team since', group: SPORT, hiddenByDefault: true },
    coaches: { label: 'Coach', group: SPORT, hiddenByDefault: true },
    external_coaches: {
        label: 'External coach',
        group: SPORT,
        hiddenByDefault: true,
    },
    medals: { label: 'Medals', group: SPORT, hiddenByDefault: true },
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
    appointment: {
        label: 'Appointment',
        group: SERVICE,
        hiddenByDefault: true,
    },
    home_district: {
        label: 'Home district',
        group: PERSONAL,
        hiddenByDefault: true,
    },
    home_address: {
        label: 'Home address',
        group: PERSONAL,
        hiddenByDefault: true,
    },
    status: { label: 'Status', group: SERVICE, hiddenByDefault: true },
    posting: { label: 'Posting', group: SERVICE },
    other_notes: {
        label: 'Other notes',
        group: PERSONAL,
        hiddenByDefault: true,
    },
    actions: ACTIONS_COLUMN,
} satisfies ListingColumns;

export type MemberColumnId = keyof typeof MEMBER_COLUMNS;

export const MEMBERS_TABLE: ColumnChoice = {
    name: 'members',
    columns: MEMBER_COLUMNS,
};
