import {
    EmptyRow,
    ListingColumnHeads,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import {
    ListingCell,
    SelectionHeaderCheckbox,
    SelectionRowCheckbox,
} from '@/components/data-table/table-primitives';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import type { RowActions } from './team-cells';
import {
    ActionsCell,
    InchargeCell,
    LocationCell,
    PlayersCell,
    StaffCell,
} from './team-cells';
import type { PaginatedTeams } from './types';

export function TeamsTable({
    teams,
    hasActiveFilters,
    selectedIds,
    onToggleRow,
    onTogglePage,
    ...actions
}: {
    teams: PaginatedTeams;
    hasActiveFilters: boolean;
    selectedIds: Set<number>;
    onToggleRow: (teamId: number) => void;
    onTogglePage: () => void;
} & RowActions) {
    const { t } = useTranslation();
    const selectedCount = teams.data.filter((team) =>
        selectedIds.has(team.id),
    ).length;
    const allSelected =
        selectedCount > 0 && selectedCount === teams.data.length;

    return (
        <ListingTable>
            <TableHeader className="sticky top-0 z-20">
                <TableRow className="hover:bg-transparent">
                    <ListingColumnHeads
                        selectAll={
                            <SelectionHeaderCheckbox
                                checked={allSelected}
                                indeterminate={
                                    !allSelected && selectedCount > 0
                                }
                                onCheckedChange={onTogglePage}
                                label={t('Select all on page')}
                            />
                        }
                    />
                </TableRow>
            </TableHeader>
            <TableBody>
                {teams.data.length === 0 && (
                    <EmptyRow>
                        {hasActiveFilters
                            ? t('No teams match your filters.')
                            : t('No teams yet.')}
                    </EmptyRow>
                )}
                {teams.data.map((team, index) => (
                    <TableRow
                        key={team.id}
                        data-state={
                            selectedIds.has(team.id) ? 'selected' : undefined
                        }
                        className="cursor-pointer"
                        onClick={() => actions.onQuickView(team.id)}
                    >
                        <ListingCell column="select">
                            <SelectionRowCheckbox
                                checked={selectedIds.has(team.id)}
                                onCheckedChange={() => onToggleRow(team.id)}
                                label={t('Select row')}
                            />
                        </ListingCell>
                        <ListingCell
                            column="sno"
                            className="text-center font-mono text-muted-foreground tabular-nums"
                        >
                            {(teams.from ?? 1) + index}
                        </ListingCell>
                        <ListingCell column="team" className="font-medium">
                            {team.name}
                        </ListingCell>
                        <ListingCell column="sport">
                            {team.sport?.name ?? '-'}
                        </ListingCell>
                        <ListingCell column="session">
                            {team.session?.name ?? '-'}
                        </ListingCell>
                        <ListingCell column="location">
                            <LocationCell team={team} />
                        </ListingCell>
                        <ListingCell column="incharge">
                            <InchargeCell
                                team={team}
                                onOpen={() => actions.onOpenIncharge(team)}
                            />
                        </ListingCell>
                        <ListingCell column="players">
                            <PlayersCell team={team} />
                        </ListingCell>
                        <ListingCell column="staff">
                            <StaffCell team={team} />
                        </ListingCell>
                        <ListingCell column="actions">
                            <ActionsCell team={team} {...actions} />
                        </ListingCell>
                    </TableRow>
                ))}
            </TableBody>
        </ListingTable>
    );
}
