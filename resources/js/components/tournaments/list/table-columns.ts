import { ACTIONS_COLUMN } from '@/components/data-table/table-columns';
import type { ColumnChoice } from '@/components/data-table/table-columns';

export const TOURNAMENTS_TABLE = {
    name: 'tournaments',
    columns: {
        select: { label: 'Select all on page', required: true },
        sno: { label: 'S.No.', required: true },
        name: { label: 'Name', required: true },
        session: { label: 'Session', hiddenByDefault: true },
        tier: { label: 'Tier' },
        sport: { label: 'Sport' },
        venue: { label: 'Venue' },
        date: { label: 'Date' },
        status: { label: 'Status' },
        events: { label: 'Events' },
        teams: { label: 'Teams', hiddenByDefault: true },
        participants: { label: 'Participants' },
        gold: { label: 'Gold' },
        silver: { label: 'Silver' },
        bronze: { label: 'Bronze' },
        merit: { label: 'Merit' },
        medals: { label: 'Medals' },
        created: { label: 'Created' },
        actions: ACTIONS_COLUMN,
    },
} satisfies ColumnChoice;
