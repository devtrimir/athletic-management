import {
    ActionsHead,
    ListingColumnHeads,
} from '@/components/data-table/listing-columns';
import type { ListingColumn } from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import { listingHeadCellClass } from '@/components/data-table/table-primitives';
import { Checkbox } from '@/components/ui/checkbox';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { headerCheckedState } from '@/hooks/use-id-selection';
import type { IdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import { TournamentRow } from './tournament-row';
import type { ListedTournament, PaginatedTournaments } from './types';

/** The columns between the checkbox and the actions. */
const COLUMNS: ListingColumn[] = [
    { label: 'S.No.' },
    { label: 'Name' },
    { label: 'Tier' },
    { label: 'Sport' },
    { label: 'Venue' },
    { label: 'Date' },
    { label: 'Status' },
    { label: 'Events' },
    { label: 'Participants' },
    { label: 'Gold' },
    { label: 'Silver' },
    { label: 'Bronze' },
    { label: 'Merit' },
    { label: 'Medals' },
    { label: 'Created' },
];

export function TournamentsTable({
    tournaments,
    hasFilters,
    selection,
    onQuickOverview,
}: {
    tournaments: PaginatedTournaments;
    hasFilters: boolean;
    selection: IdSelection;
    onQuickOverview: (tournament: ListedTournament) => void;
}) {
    const { t } = useTranslation();
    const rows = tournaments.data;
    const pageIds = rows.map(({ id }) => id);

    return (
        <ListingTable>
            <TableHeader className="sticky top-0 z-10">
                <TableRow className="hover:bg-transparent">
                    <TableHead className={listingHeadCellClass}>
                        <Checkbox
                            checked={headerCheckedState(pageIds, selection.ids)}
                            onCheckedChange={() =>
                                selection.togglePage(pageIds)
                            }
                            aria-label={t('Select all on page')}
                        />
                    </TableHead>
                    <ListingColumnHeads columns={COLUMNS} />
                    <ActionsHead />
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={COLUMNS.length + 2}
                            className="py-12 text-center text-muted-foreground"
                        >
                            {hasFilters
                                ? t('No tournaments match your filters.')
                                : t('No tournaments yet.')}
                        </TableCell>
                    </TableRow>
                )}
                {rows.map((tournament, index) => (
                    <TournamentRow
                        key={tournament.id}
                        tournament={tournament}
                        serial={(tournaments.from ?? 1) + index}
                        isSelected={selection.ids.has(tournament.id)}
                        onToggle={() => selection.toggle(tournament.id)}
                        onQuickOverview={() => onQuickOverview(tournament)}
                    />
                ))}
            </TableBody>
        </ListingTable>
    );
}
