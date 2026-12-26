import type { ListingColumn } from '@/components/data-table/listing-columns';

export const ACTIONS_WIDTH = 84;

/** The columns before the actions. The address takes the remaining space. */
export const COLUMNS: ListingColumn[] = [
    { label: 'S.No.', width: 44, headClass: 'text-center' },
    { label: 'Venue', width: 260 },
    { label: 'Code', width: 120 },
    { label: 'City', width: 130 },
    { label: 'Address' },
    { label: 'Coordinates', width: 150 },
    { label: 'Radius', width: 90 },
    { label: 'Status', width: 100 },
];
