import {
    EmptyRow,
    ListingColumnHeads,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import type { PaginatedVenues } from './types';
import { VenueRow } from './venue-row';

export function VenuesTable({ venues }: { venues: PaginatedVenues }) {
    const { t } = useTranslation();

    return (
        <ListingTable>
            <TableHeader className="sticky top-0 z-20">
                <TableRow className="hover:bg-transparent">
                    <ListingColumnHeads />
                </TableRow>
            </TableHeader>
            <TableBody>
                {venues.data.length === 0 && (
                    <EmptyRow>{t('No training venues found.')}</EmptyRow>
                )}
                {venues.data.map((venue, index) => (
                    <VenueRow
                        key={venue.id}
                        venue={venue}
                        serial={(venues.from ?? 1) + index}
                    />
                ))}
            </TableBody>
        </ListingTable>
    );
}
