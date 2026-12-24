import { ListingTable } from '@/components/data-table/listing-layout';
import {
    SelectionHeaderCheckbox,
    SelectionRowCheckbox,
    listingCellClass,
    listingHeadCellClass,
    stickyLeftBodyCellClass,
    stickyLeftHeadCellClass,
    stickyRightBodyCellClass,
    stickyRightHeadCellClass,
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
import type { RowActions } from './team-cells';
import {
    ActionsCell,
    InchargeCell,
    LocationCell,
    PlayersCell,
    StaffCell,
} from './team-cells';
import type { PaginatedTeams } from './types';

/** Left offsets (px) of the pinned select / S.No / Team columns. */
const STICKY_LEFT = { select: 0, sno: 36, team: 80 };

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
                <col className="w-9" />
                <col className="w-11" />
                <col />
                <col className="w-[13%]" />
                <col className="w-[18%]" />
                <col className="w-[31%]" />
                <col className="w-[130px]" />
                <col className="w-[152px]" />
            </colgroup>
            <TableHeader className="sticky top-0 z-20">
                <TableRow className="hover:bg-transparent">
                    <TableHead
                        style={{ left: STICKY_LEFT.select }}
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
                    <TableHead
                        style={{ left: STICKY_LEFT.sno }}
                        className={cn(
                            listingHeadCellClass,
                            stickyLeftHeadCellClass,
                            'text-center',
                        )}
                    >
                        {t('S.No.')}
                    </TableHead>
                    <TableHead
                        style={{ left: STICKY_LEFT.team }}
                        className={cn(
                            listingHeadCellClass,
                            stickyLeftHeadCellClass,
                        )}
                    >
                        {t('Team')}
                    </TableHead>
                    <TableHead className={listingHeadCellClass}>
                        {t('Location')}
                    </TableHead>
                    <TableHead className={listingHeadCellClass}>
                        {t('Team Prabhari')}
                    </TableHead>
                    <TableHead className={listingHeadCellClass}>
                        {t('Players')}
                    </TableHead>
                    <TableHead className={listingHeadCellClass}>
                        {t('Staff')}
                    </TableHead>
                    <TableHead
                        className={cn(
                            listingHeadCellClass,
                            stickyRightHeadCellClass,
                            'text-right',
                        )}
                    >
                        {t('Actions')}
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {teams.data.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={8}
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
                        <TableCell
                            style={{ left: STICKY_LEFT.select }}
                            className={cn(
                                listingCellClass,
                                stickyLeftBodyCellClass,
                            )}
                        >
                            <SelectionRowCheckbox
                                checked={selectedIds.has(team.id)}
                                onCheckedChange={() => onToggleRow(team.id)}
                                label={t('Select row')}
                            />
                        </TableCell>
                        <TableCell
                            style={{ left: STICKY_LEFT.sno }}
                            className={cn(
                                listingCellClass,
                                stickyLeftBodyCellClass,
                                'text-center font-mono text-muted-foreground tabular-nums',
                            )}
                        >
                            {(teams.from ?? 1) + index}
                        </TableCell>
                        <TableCell
                            style={{ left: STICKY_LEFT.team }}
                            className={cn(
                                listingCellClass,
                                stickyLeftBodyCellClass,
                                'font-medium',
                            )}
                        >
                            {team.name}
                        </TableCell>
                        <TableCell className={listingCellClass}>
                            <LocationCell team={team} />
                        </TableCell>
                        <TableCell className={listingCellClass}>
                            <InchargeCell
                                team={team}
                                onOpen={() => actions.onOpenIncharge(team)}
                            />
                        </TableCell>
                        <TableCell className={listingCellClass}>
                            <PlayersCell team={team} />
                        </TableCell>
                        <TableCell className={listingCellClass}>
                            <StaffCell team={team} />
                        </TableCell>
                        <TableCell
                            className={cn(
                                listingCellClass,
                                stickyRightBodyCellClass,
                            )}
                        >
                            <ActionsCell team={team} {...actions} />
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </ListingTable>
    );
}
