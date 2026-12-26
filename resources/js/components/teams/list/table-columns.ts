import type { ListingColumn } from '@/components/data-table/listing-columns';

/** Left offsets (px) of the pinned columns; each one is the sum of the widths before it. */
export const STICKY_LEFT = { checkbox: 0, serial: 36, team: 80 };

/** The columns between the checkbox and the actions. */
export const COLUMNS: ListingColumn[] = [
    {
        label: 'S.No.',
        width: 44,
        left: STICKY_LEFT.serial,
        headClass: 'text-center',
    },
    { label: 'Team', left: STICKY_LEFT.team },
    { label: 'Location' },
    { label: 'Team Prabhari' },
    { label: 'Players' },
    { label: 'Staff' },
];

/** Checkbox and actions come on top of COLUMNS. */
export const COLUMN_COUNT = COLUMNS.length + 2;
