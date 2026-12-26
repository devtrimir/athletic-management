import {
    ACTIONS_COLUMN,
    SELECT_COLUMN,
    SERIAL_COLUMN,
} from '@/components/data-table/table-columns';
import type { ColumnChoice } from '@/components/data-table/table-columns';

export const TEAMS_TABLE = {
    name: 'teams',
    columns: {
        select: SELECT_COLUMN,
        sno: SERIAL_COLUMN,
        team: { label: 'Team', pinned: 'left', required: true },
        sport: { label: 'Sport', hiddenByDefault: true },
        session: { label: 'Session', hiddenByDefault: true },
        location: { label: 'Location' },
        incharge: { label: 'Team Prabhari' },
        players: { label: 'Players' },
        staff: { label: 'Staff' },
        actions: ACTIONS_COLUMN,
    },
} satisfies ColumnChoice;
