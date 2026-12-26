import type { ListingColumn } from '@/components/data-table/listing-columns';

/** The first column holds the arrow that opens an entry. The record takes the remaining space. */
export const COLUMNS: ListingColumn[] = [
    { label: '', width: 32 },
    { label: 'S.No.', width: 44, headClass: 'text-center' },
    { label: 'When', width: 175 },
    { label: 'Actor', width: 200 },
    { label: 'Action', width: 140 },
    { label: 'Record' },
    { label: 'Source', width: 110 },
    { label: 'IP address', width: 130 },
    { label: 'Request', width: 90 },
];
