import { ListingTable } from '@/components/data-table/listing-layout';
import {
    listingHeadCellClass,
    stickyRightHeadCellClass,
} from '@/components/data-table/table-primitives';
import { headerCheckedState } from '@/components/teams/show/use-id-selection';
import type { IdSelection } from '@/components/teams/show/use-id-selection';
import { Checkbox } from '@/components/ui/checkbox';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { TournamentRow } from './tournament-row';
import type { ListedTournament, PaginatedTournaments } from './types';

const CHECKBOX_WIDTH = 40;
const ACTIONS_WIDTH = 136;

/** The columns between the checkbox and the actions. The name takes the remaining space. */
const COLUMNS: { label: string; width?: number }[] = [
    { label: 'S.No.', width: 48 },
    { label: 'Name' },
    { label: 'Tier', width: 90 },
    { label: 'Sport', width: 160 },
    { label: 'Venue', width: 170 },
    { label: 'Date', width: 215 },
    { label: 'Status', width: 100 },
    { label: 'Events', width: 76 },
    { label: 'Participants', width: 112 },
    { label: 'Gold', width: 72 },
    { label: 'Silver', width: 72 },
    { label: 'Bronze', width: 72 },
    { label: 'Merit', width: 72 },
    { label: 'Medals', width: 68 },
    { label: 'Created', width: 100 },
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
        <ListingTable minWidth={1843} centered>
            <colgroup>
                <col style={{ width: CHECKBOX_WIDTH }} />
                {COLUMNS.map(({ label, width }) => (
                    <col key={label} style={{ width }} />
                ))}
                <col style={{ width: ACTIONS_WIDTH }} />
            </colgroup>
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
                    {COLUMNS.map(({ label }) => (
                        <TableHead key={label} className={listingHeadCellClass}>
                            {t(label)}
                        </TableHead>
                    ))}
                    <TableHead
                        className={cn(
                            listingHeadCellClass,
                            stickyRightHeadCellClass,
                        )}
                    >
                        {t('Actions')}
                    </TableHead>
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
