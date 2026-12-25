/**
 * Pinned columns must be exactly as wide as their offsets assume. The table
 * itself auto-sizes, so each cell's width is pinned too (min = max = width);
 * otherwise a gap opens between the pinned columns and content scrolls
 * through it.
 */
function pinned(left: number, width: number) {
    return { left, width, minWidth: width, maxWidth: width };
}

export const PINNED = {
    checkbox: pinned(0, 36),
    serial: pinned(36, 52),
    date: pinned(88, 96),
};

/** The columns between the pinned ones and the actions. The member takes the remaining space. */
export const COLUMNS: {
    label: string;
    widthClass?: string;
    headClass?: string;
}[] = [
    { label: 'Entry source', widthClass: 'w-[112px]' },
    { label: 'Photo', widthClass: 'w-[56px]' },
    { label: 'Member' },
    { label: 'External coach', widthClass: 'w-[180px]' },
    { label: 'Venue', widthClass: 'min-w-[200px]' },
    { label: 'Sport', widthClass: 'w-[130px]' },
    { label: 'Attendance', widthClass: 'w-[100px]' },
    { label: 'Corrected status', widthClass: 'w-[140px]' },
    { label: 'Geo status', widthClass: 'w-[130px]' },
    { label: 'Review action', widthClass: 'w-[140px]' },
    { label: 'Distance', widthClass: 'w-[96px]', headClass: 'text-right' },
];

/** Checkbox, serial number, date and actions come on top of COLUMNS. */
export const COLUMN_COUNT = COLUMNS.length + 4;
