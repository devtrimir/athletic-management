import type { ListingColumn } from '@/components/data-table/listing-columns';

/** Left offsets (px) of the pinned columns; each one is the sum of the widths before it. */
export const STICKY_LEFT = { checkbox: 0, serial: 36, team: 80 };

export const CHECKBOX_WIDTH = 36;
export const ACTIONS_WIDTH = 152;

/** The columns between the checkbox and the actions. The team name takes the remaining space. */
export const COLUMNS: ListingColumn[] = [
    {
        label: 'S.No.',
        width: 44,
        left: STICKY_LEFT.serial,
        headClass: 'text-center',
    },
    { label: 'Team', left: STICKY_LEFT.team },
    { label: 'Location', width: '13%' },
    { label: 'Team Prabhari', width: '18%' },
    { label: 'Players', width: '31%' },
    { label: 'Staff', width: 130 },
];

/** Checkbox and actions come on top of COLUMNS. */
export const COLUMN_COUNT = COLUMNS.length + 2;
