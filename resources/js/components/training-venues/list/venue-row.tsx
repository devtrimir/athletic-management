import { Link, router } from '@inertiajs/react';
import { Eye, Pencil } from 'lucide-react';
import {
    edit as editVenue,
    show as showVenue,
} from '@/actions/App/Http/Controllers/TrainingVenueController';
import { ListingCell } from '@/components/data-table/table-primitives';
import { Button } from '@/components/ui/button';
import { TableRow } from '@/components/ui/table';
import { useAuthorization } from '@/hooks/use-authorization';
import { useTranslation } from '@/hooks/use-translation';
import type { TrainingVenue } from '../types';
import { VenueStatusBadge } from '../venue-status-badge';

/** A click anywhere in the row opens the venue. */
export function VenueRow({
    venue,
    serial,
}: {
    venue: TrainingVenue;
    serial: number;
}) {
    return (
        <TableRow
            className="cursor-pointer"
            onClick={() => router.visit(showVenue.url(venue.id))}
        >
            <ListingCell
                column="sno"
                className="text-center font-mono text-muted-foreground tabular-nums"
            >
                {serial}
            </ListingCell>
            <ListingCell column="name">
                <span className="font-medium">{venue.name}</span>
            </ListingCell>
            <ListingCell column="code">{venue.code || '-'}</ListingCell>
            <ListingCell column="city">{venue.city || '-'}</ListingCell>
            <ListingCell column="state">{venue.state || '-'}</ListingCell>
            <ListingCell column="address">{venue.address || '-'}</ListingCell>
            <ListingCell
                column="coordinates"
                className="font-mono tabular-nums"
            >
                {shortCoordinates(venue)}
            </ListingCell>
            <ListingCell column="radius" className="tabular-nums">
                {venue.allowed_radius_meters} m
            </ListingCell>
            <ListingCell column="status">
                <VenueStatusBadge status={venue.status} />
            </ListingCell>
            <ListingCell column="remarks">{venue.remarks || '-'}</ListingCell>
            <ListingCell column="actions">
                <RowActions venueId={venue.id} />
            </ListingCell>
        </TableRow>
    );
}

/** Four decimals are about 11 metres, which is enough to recognise a place. */
function shortCoordinates({ latitude, longitude }: TrainingVenue): string {
    if (!latitude || !longitude) {
        return '-';
    }

    return `${Number(latitude).toFixed(4)}, ${Number(longitude).toFixed(4)}`;
}

function RowActions({ venueId }: { venueId: number }) {
    const { t } = useTranslation();
    const { can } = useAuthorization();

    return (
        <div
            className="flex items-center justify-end gap-0.5"
            onClick={(event) => event.stopPropagation()}
        >
            <Button asChild size="icon" variant="ghost" title={t('View')}>
                <Link href={showVenue.url(venueId)}>
                    <Eye className="size-4" />
                </Link>
            </Button>
            {can('training-venues.update') && (
                <Button asChild size="icon" variant="ghost" title={t('Edit')}>
                    <Link href={editVenue.url(venueId)}>
                        <Pencil className="size-4" />
                    </Link>
                </Button>
            )}
        </div>
    );
}
