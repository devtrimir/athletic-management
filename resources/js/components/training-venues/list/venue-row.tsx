import { Link, router } from '@inertiajs/react';
import { Eye, Pencil } from 'lucide-react';
import {
    edit as editVenue,
    show as showVenue,
} from '@/actions/App/Http/Controllers/TrainingVenueController';
import {
    ListingCell,
    stickyRightBodyCellClass,
} from '@/components/data-table/table-primitives';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TableRow } from '@/components/ui/table';
import { useAuthorization } from '@/hooks/use-authorization';
import { useTranslation } from '@/hooks/use-translation';
import { translateValue } from '@/lib/external-coaching';
import type { TrainingVenue } from '../types';

/** A click anywhere in the row opens the venue. */
export function VenueRow({
    venue,
    serial,
}: {
    venue: TrainingVenue;
    serial: number;
}) {
    const { t } = useTranslation();

    return (
        <TableRow
            className="cursor-pointer"
            onClick={() => router.visit(showVenue.url(venue.id))}
        >
            <ListingCell className="text-center font-mono text-muted-foreground tabular-nums">
                {serial}
            </ListingCell>
            <ListingCell>
                <span className="block truncate font-medium">{venue.name}</span>
            </ListingCell>
            <ListingCell>{venue.code || '-'}</ListingCell>
            <ListingCell>{venue.city || '-'}</ListingCell>
            <ListingCell title={venue.address ?? undefined}>
                <span className="block truncate">{venue.address || '-'}</span>
            </ListingCell>
            <ListingCell className="font-mono tabular-nums">
                {shortCoordinates(venue)}
            </ListingCell>
            <ListingCell className="tabular-nums">
                {venue.allowed_radius_meters} m
            </ListingCell>
            <ListingCell>
                <Badge
                    variant={
                        venue.status === 'active' ? 'default' : 'secondary'
                    }
                    className="px-1.5 py-0 text-[10px]"
                >
                    {translateValue(venue.status, t)}
                </Badge>
            </ListingCell>
            <ListingCell className={stickyRightBodyCellClass}>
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
