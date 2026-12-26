import {
    ActionsHead,
    ListingColumnHeads,
    ListingColumnWidths,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-layout';
import {
    TableBody,
    TableCell,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { ACTIONS_WIDTH, COLUMNS } from './table-columns';
import type { PaginatedVenues } from './types';
import { VenueRow } from './venue-row';

export function VenuesTable({ venues }: { venues: PaginatedVenues }) {
    const { t } = useTranslation();

    return (
        <ListingTable minWidth={1000}>
            <colgroup>
                <ListingColumnWidths columns={COLUMNS} />
                <col style={{ width: ACTIONS_WIDTH }} />
            </colgroup>
            <TableHeader className="sticky top-0 z-20">
                <TableRow className="hover:bg-transparent">
                    <ListingColumnHeads columns={COLUMNS} />
                    <ActionsHead />
                </TableRow>
            </TableHeader>
            <TableBody>
                {venues.data.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={COLUMNS.length + 1}
                            className="py-12 text-center text-muted-foreground"
                        >
                            {t('No training venues found.')}
                        </TableCell>
                    </TableRow>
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
