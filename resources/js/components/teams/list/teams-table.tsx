import {
    ActionsHead,
    ListingColumnHeads,
    ListingColumnWidths,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import {
    ListingCell,
    SelectionHeaderCheckbox,
    SelectionRowCheckbox,
    StickyLeftCell,
    listingHeadCellClass,
    stickyLeftHeadCellClass,
    stickyRightBodyCellClass,
} from '@/components/data-table/table-primitives';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import {
    ACTIONS_WIDTH,
    CHECKBOX_WIDTH,
    COLUMNS,
    COLUMN_COUNT,
    STICKY_LEFT,
} from './table-columns';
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
        <ListingTable minWidth={1400}>
            <colgroup>
                <col style={{ width: CHECKBOX_WIDTH }} />
                <ListingColumnWidths columns={COLUMNS} />
                <col style={{ width: ACTIONS_WIDTH }} />
            </colgroup>
            <TableHeader className="sticky top-0 z-20">
                <TableRow className="hover:bg-transparent">
                    <TableHead
                        style={{ left: STICKY_LEFT.checkbox }}
                        className={cn(
                            listingHeadCellClass,
                            stickyLeftHeadCellClass,
                        )}
                    >
                        <SelectionHeaderCheckbox
                            checked={allSelected}
                            indeterminate={!allSelected && selectedCount > 0}
                            onCheckedChange={onTogglePage}
                            label={t('Select all on page')}
                        />
                    </TableHead>
                    <ListingColumnHeads columns={COLUMNS} />
                    <ActionsHead />
                </TableRow>
            </TableHeader>
            <TableBody>
                {teams.data.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={COLUMN_COUNT}
                            className="py-12 text-center text-muted-foreground"
                        >
                            {hasActiveFilters
                                ? t('No teams match your filters.')
                                : t('No teams yet.')}
                        </TableCell>
                    </TableRow>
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
                        <StickyLeftCell left={STICKY_LEFT.checkbox}>
                            <SelectionRowCheckbox
                                checked={selectedIds.has(team.id)}
                                onCheckedChange={() => onToggleRow(team.id)}
                                label={t('Select row')}
                            />
                        </StickyLeftCell>
                        <StickyLeftCell
                            left={STICKY_LEFT.serial}
                            className="text-center font-mono text-muted-foreground tabular-nums"
                        >
                            {(teams.from ?? 1) + index}
                        </StickyLeftCell>
                        <StickyLeftCell
                            left={STICKY_LEFT.team}
                            className="font-medium"
                        >
                            {team.name}
                        </StickyLeftCell>
                        <ListingCell>
                            <LocationCell team={team} />
                        </ListingCell>
                        <ListingCell>
                            <InchargeCell
                                team={team}
                                onOpen={() => actions.onOpenIncharge(team)}
                            />
                        </ListingCell>
                        <ListingCell>
                            <PlayersCell team={team} />
                        </ListingCell>
                        <ListingCell>
                            <StaffCell team={team} />
                        </ListingCell>
                        <ListingCell className={stickyRightBodyCellClass}>
                            <ActionsCell team={team} {...actions} />
                        </ListingCell>
                    </TableRow>
                ))}
            </TableBody>
        </ListingTable>
    );
}
