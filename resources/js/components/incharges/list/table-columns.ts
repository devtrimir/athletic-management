import type { ListingColumn } from '@/components/data-table/listing-columns';

/** Left offsets (px) of the pinned columns; each one is the sum of the widths before it. */
export const STICKY_LEFT = { sno: 0, pno: 44, rank: 154, name: 274 };

export const PERSON_COLUMNS: ListingColumn[] = [
    { label: 'S.No.', width: 44, left: STICKY_LEFT.sno },
    { label: 'PNO', width: 110, left: STICKY_LEFT.pno },
    { label: 'Rank', width: 120, left: STICKY_LEFT.rank },
    { label: 'Name', width: 200, left: STICKY_LEFT.name },
];

/** One row per team. */
export const TEAM_COLUMNS: ListingColumn[] = [
    { label: 'S.No.' },
    { label: 'Team' },
    { label: 'Session' },
    { label: 'Location' },
    { label: 'Assigned at' },
];

/** The actions come on top of the columns above. */
export const COLUMN_COUNT = PERSON_COLUMNS.length + TEAM_COLUMNS.length + 1;
