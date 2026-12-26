import {
    ACTIONS_COLUMN,
    SERIAL_COLUMN,
} from '@/components/data-table/table-columns';
import type { ColumnChoice } from '@/components/data-table/table-columns';

export const ASSIGNMENTS_TABLE = {
    name: 'external-coaching-assignments',
    columns: {
        sno: SERIAL_COLUMN,
        photo: { label: 'Photo', width: 60, pinned: 'left' },
        member: { label: 'Member', pinned: 'left', required: true },
        coach: { label: 'Coach' },
        phone: { label: 'Phone', hiddenByDefault: true },
        venue: { label: 'Venue' },
        sport: { label: 'Sport' },
        schedule: { label: 'Schedule' },
        attendance_mode: { label: 'Attendance mode' },
        start: { label: 'Start' },
        end: { label: 'End' },
        permission: { label: 'Permission reference', hiddenByDefault: true },
        remarks: { label: 'Remarks', hiddenByDefault: true },
        status: { label: 'Status' },
        actions: ACTIONS_COLUMN,
    },
} satisfies ColumnChoice;
