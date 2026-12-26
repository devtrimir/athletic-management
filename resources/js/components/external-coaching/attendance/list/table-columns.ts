import type { ListingColumn } from '@/components/data-table/listing-columns';

/**
 * Offset and width (px) of the pinned columns; each offset is the sum of the
 * widths before it. The table sizes itself to its content, so the cells need both.
 */
export const PINNED = {
    checkbox: { left: 0, width: 36 },
    serial: { left: 36, width: 52 },
    date: { left: 88, width: 96 },
};

export const ACTIONS_WIDTH = 104;

/** The columns between the checkbox and the actions. The member takes the remaining space. */
export const COLUMNS: ListingColumn[] = [
    { label: 'S.No.', ...PINNED.serial, headClass: 'text-center' },
    { label: 'Date', ...PINNED.date },
    { label: 'Entry source', width: 112 },
    { label: 'Photo', width: 56 },
    { label: 'Member' },
    { label: 'External coach', width: 180 },
    { label: 'Venue', headClass: 'min-w-[200px]' },
    { label: 'Sport', width: 130 },
    { label: 'Attendance', width: 100 },
    { label: 'Corrected status', width: 140 },
    { label: 'Geo status', width: 130 },
    { label: 'Review action', width: 140 },
    { label: 'Distance', width: 96, headClass: 'text-right' },
];

/** Checkbox and actions come on top of COLUMNS. */
export const COLUMN_COUNT = COLUMNS.length + 2;
