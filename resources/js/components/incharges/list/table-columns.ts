import {
    ACTIONS_COLUMN,
    SERIAL_COLUMN,
} from '@/components/data-table/table-columns';
import type { ColumnChoice } from '@/components/data-table/table-columns';

/** One table row per team, so the serial number and name of the team always stay. */
const TEAM_COLUMNS = {
    team_sno: { label: 'S.No.', required: true },
    team: { label: 'Team', required: true },
    sport: { label: 'Sport', hiddenByDefault: true },
    session: { label: 'Session' },
    location: { label: 'Location' },
    assigned_at: { label: 'Assigned at' },
} satisfies ColumnChoice['columns'];

export const TEAM_COLUMN_IDS = Object.keys(TEAM_COLUMNS);

export const INCHARGES_TABLE = {
    name: 'incharges',
    columns: {
        sno: SERIAL_COLUMN,
        pno: { label: 'PNO', width: 110, pinned: 'left' },
        rank: { label: 'Rank', width: 120, pinned: 'left' },
        name: { label: 'Name', pinned: 'left', required: true },
        mobile: { label: 'Mobile', hiddenByDefault: true },
        email: { label: 'Email', hiddenByDefault: true },
        ...TEAM_COLUMNS,
        actions: ACTIONS_COLUMN,
    },
} satisfies ColumnChoice;
