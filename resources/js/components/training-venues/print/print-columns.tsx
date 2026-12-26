import type { PrintColumn } from '@/components/print/columns-print';
import { translateValue } from '@/lib/external-coaching';
import type { PrintedVenue } from './types';

export const PRINT_COLUMNS: PrintColumn<PrintedVenue>[] = [
    {
        key: 'name',
        weight: 3,
        label: 'Venue',
        cell: (venue) => <strong>{venue.name}</strong>,
    },
    {
        key: 'code',
        weight: 1,
        breakAny: true,
        label: 'Code',
        cell: (venue) => venue.code ?? '-',
    },
    {
        key: 'city',
        weight: 1.5,
        label: 'City',
        cell: (venue) => venue.city ?? '-',
    },
    {
        key: 'radius',
        weight: 1.1,
        label: 'Radius',
        cell: (venue) => `${venue.allowed_radius_meters} m`,
    },
    {
        key: 'status',
        weight: 1,
        label: 'Status',
        cell: (venue, t) => translateValue(venue.status, t),
    },
];
