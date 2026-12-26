import {
    ACTIONS_COLUMN,
    SELECT_COLUMN,
    SERIAL_COLUMN,
} from '@/components/data-table/table-columns';
import type { ColumnChoice } from '@/components/data-table/table-columns';

export const ATTENDANCES_TABLE = {
    name: 'external-training-attendances',
    columns: {
        select: { ...SELECT_COLUMN, headClass: 'print:hidden' },
        sno: SERIAL_COLUMN,
        date: { label: 'Date', pinned: 'left', required: true },
        source: { label: 'Entry source' },
        photo: { label: 'Photo' },
        member: { label: 'Member', required: true },
        coach: { label: 'External coach' },
        venue: { label: 'Venue', headClass: 'min-w-[200px]' },
        sport: { label: 'Sport' },
        attendance: { label: 'Attendance' },
        corrected_status: { label: 'Corrected status' },
        geo_status: { label: 'Geo status' },
        flag_reason: { label: 'Flag reason', hiddenByDefault: true },
        review: { label: 'Review action' },
        distance: { label: 'Distance' },
        actions: ACTIONS_COLUMN,
    },
} satisfies ColumnChoice;
