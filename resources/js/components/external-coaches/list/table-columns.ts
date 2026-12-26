import type { ListingColumn } from '@/components/data-table/listing-columns';

/** Left offsets (px) of the pinned columns; each one is the sum of the widths before it. */
export const STICKY_LEFT = { checkbox: 0, serial: 36, photo: 80, name: 132 };

/** The columns between the checkbox and the actions. */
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
    { label: 'Phone' },
    { label: 'Sports' },
    { label: 'Training venues' },
    { label: 'Experience' },
    { label: 'Active players' },
    { label: 'Status' },
];

/** Checkbox and actions come on top of COLUMNS. */
export const COLUMN_COUNT = COLUMNS.length + 2;
