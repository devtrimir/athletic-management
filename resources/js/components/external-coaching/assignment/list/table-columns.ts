import type { ListingColumn } from '@/components/data-table/listing-columns';

/** Left offsets (px) of the pinned columns; each one is the sum of the widths before it. */
export const STICKY_LEFT = { serial: 0, photo: 44, member: 96 };

export const ACTIONS_WIDTH = 84;

/** All fixed widths below and the actions (1402 px), plus at least 190 px for the schedule. */
export const TABLE_MIN_WIDTH = 1592;

/** The columns before the actions. The schedule takes the remaining space. */
export const COLUMNS: ListingColumn[] = [
    {
        label: 'S.No.',
        width: 44,
        left: STICKY_LEFT.serial,
        headClass: 'text-center',
    },
    { label: 'Photo', width: 52, left: STICKY_LEFT.photo },
    { label: 'Member', width: 230, left: STICKY_LEFT.member },
    { label: 'Coach', width: 190 },
    { label: 'Venue', width: 240 },
    { label: 'Sport', width: 140 },
    { label: 'Schedule' },
    { label: 'Attendance mode', width: 120 },
    { label: 'Start', width: 96 },
    { label: 'End', width: 96 },
    { label: 'Status', width: 110 },
];
