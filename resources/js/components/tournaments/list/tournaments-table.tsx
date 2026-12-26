import {
    EmptyRow,
    ListingColumnHeads,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import { Checkbox } from '@/components/ui/checkbox';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { headerCheckedState } from '@/hooks/use-id-selection';
import type { IdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import { TournamentRow } from './tournament-row';
import type { ListedTournament, PaginatedTournaments } from './types';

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
                    <ListingColumnHeads
                        selectAll={
                            <Checkbox
                                checked={headerCheckedState(
                                    pageIds,
                                    selection.ids,
                                )}
                                onCheckedChange={() =>
                                    selection.togglePage(pageIds)
                                }
                                aria-label={t('Select all on page')}
                            />
                        }
                    />
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.length === 0 && (
                    <EmptyRow>
                        {hasFilters
                            ? t('No tournaments match your filters.')
                            : t('No tournaments yet.')}
                    </EmptyRow>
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
