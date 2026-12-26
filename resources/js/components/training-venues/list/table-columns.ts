import { ACTIONS_COLUMN } from '@/components/data-table/table-columns';
import type { ColumnChoice } from '@/components/data-table/table-columns';

export const VENUES_TABLE = {
    name: 'training-venues',
    columns: {
        sno: { label: 'S.No.', required: true },
        name: { label: 'Venue', required: true },
        code: { label: 'Code' },
        city: { label: 'City' },
        state: { label: 'State', hiddenByDefault: true },
        address: { label: 'Address' },
        coordinates: { label: 'Coordinates' },
        radius: { label: 'Radius' },
        status: { label: 'Status' },
        remarks: { label: 'Remarks', hiddenByDefault: true },
        actions: ACTIONS_COLUMN,
    },
} satisfies ColumnChoice;
