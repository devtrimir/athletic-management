import {
    ACTIONS_COLUMN,
    SELECT_COLUMN,
    SERIAL_COLUMN,
} from '@/components/data-table/table-columns';
import type { ColumnChoice } from '@/components/data-table/table-columns';

export const EXTERNAL_COACHES_TABLE = {
    name: 'external-coaches',
    columns: {
        select: SELECT_COLUMN,
        sno: SERIAL_COLUMN,
        photo: { label: 'Photo', width: 60, pinned: 'left' },
        name: { label: 'Coach', pinned: 'left', required: true },
        email: { label: 'Email' },
        phone: { label: 'Phone' },
        sports: { label: 'Sports' },
        training_venues: { label: 'Training venues' },
        experience: { label: 'Experience' },
        active_players: { label: 'Active players' },
        status: { label: 'Status' },
        actions: ACTIONS_COLUMN,
    },
} satisfies ColumnChoice;
