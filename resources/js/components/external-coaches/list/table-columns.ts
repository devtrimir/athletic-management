/** Left offsets (px) of the pinned columns; each one is the sum of the widths before it. */
export const STICKY_LEFT = { checkbox: 0, serial: 36, photo: 80, name: 132 };

export const CHECKBOX_WIDTH = 36;
export const ACTIONS_WIDTH = 80;

/** The columns between the checkbox and the actions. The status takes the remaining space. */
export const COLUMNS: {
    label: string;
    width?: number;
    /** Set for pinned columns only. */
    left?: number;
    headClass?: string;
}[] = [
    {
        label: 'S.No.',
        width: 44,
        left: STICKY_LEFT.serial,
        headClass: 'text-center',
    },
    { label: 'Photo', width: 52, left: STICKY_LEFT.photo },
    { label: 'Coach', width: 220, left: STICKY_LEFT.name },
    { label: 'Email', width: 260 },
    { label: 'Phone', width: 140 },
    { label: 'Sports', width: 200 },
    { label: 'Training venues', width: 240 },
    { label: 'Experience', width: 100 },
    { label: 'Active players', width: 120 },
    { label: 'Status' },
];

/** Checkbox and actions come on top of COLUMNS. */
export const COLUMN_COUNT = COLUMNS.length + 2;
