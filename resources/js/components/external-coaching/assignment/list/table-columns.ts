import type { ListingColumn } from '@/components/data-table/listing-columns';

/** Left offsets (px) of the pinned columns; each one is the sum of the widths before it. */
export const STICKY_LEFT = { serial: 0, photo: 44, member: 96 };

/** The columns before the actions. */
export const COLUMNS: ListingColumn[] = [
    {
        label: 'S.No.',
        width: 44,
        left: STICKY_LEFT.serial,
        headClass: 'text-center',
    },
    { label: 'Photo', width: 52, left: STICKY_LEFT.photo },
    { label: 'Member', width: 230, left: STICKY_LEFT.member },
    { label: 'Coach' },
    { label: 'Venue' },
    { label: 'Sport' },
    { label: 'Schedule' },
    { label: 'Attendance mode' },
    { label: 'Start' },
    { label: 'End' },
    { label: 'Status' },
];
