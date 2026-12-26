import type { ListingColumn } from '@/components/data-table/listing-columns';

/** The first column holds the arrow that opens an entry. */
export const COLUMNS: ListingColumn[] = [
    { label: '' },
    { label: 'S.No.', headClass: 'text-center' },
    { label: 'When' },
    { label: 'Actor' },
    { label: 'Action' },
    { label: 'Record' },
    { label: 'Source' },
    { label: 'IP address' },
    { label: 'Request' },
];
