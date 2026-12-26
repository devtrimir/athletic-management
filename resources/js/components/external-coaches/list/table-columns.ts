import type { ListingColumn } from '@/components/data-table/listing-columns';

/** Left offsets (px) of the pinned columns; each one is the sum of the widths before it. */
export const STICKY_LEFT = { checkbox: 0, serial: 36, photo: 80, name: 132 };

export const CHECKBOX_WIDTH = 36;
export const ACTIONS_WIDTH = 80;

/** All fixed widths and the actions (1342 px), plus at least 220 px for the email. */
export const TABLE_MIN_WIDTH = 1562;

/** The columns between the checkbox and the actions. The email takes the remaining space. */
export const COLUMNS: ListingColumn[] = [
    {
        label: 'S.No.',
        width: 44,
        left: STICKY_LEFT.serial,
        headClass: 'text-center',
    },
    { label: 'Photo', width: 52, left: STICKY_LEFT.photo },
    { label: 'Coach', width: 220, left: STICKY_LEFT.name },
    { label: 'Email' },
    { label: 'Phone', width: 140 },
    { label: 'Sports', width: 200 },
    { label: 'Training venues', width: 240 },
    { label: 'Experience', width: 100 },
    { label: 'Active players', width: 120 },
    { label: 'Status', width: 110 },
];

/** Checkbox and actions come on top of COLUMNS. */
export const COLUMN_COUNT = COLUMNS.length + 2;
