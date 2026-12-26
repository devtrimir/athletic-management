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

/** The columns between the checkbox and the actions. */
export const COLUMNS: ListingColumn[] = [
    { label: 'S.No.', ...PINNED.serial, headClass: 'text-center' },
    { label: 'Date', ...PINNED.date },
    { label: 'Entry source' },
    { label: 'Photo' },
    { label: 'Member' },
    { label: 'External coach' },
    { label: 'Venue', headClass: 'min-w-[200px]' },
    { label: 'Sport' },
    { label: 'Attendance' },
    { label: 'Corrected status' },
    { label: 'Geo status' },
    { label: 'Review action' },
    { label: 'Distance', headClass: 'text-right' },
];

/** Checkbox and actions come on top of COLUMNS. */
export const COLUMN_COUNT = COLUMNS.length + 2;
