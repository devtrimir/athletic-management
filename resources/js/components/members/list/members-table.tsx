import { router } from '@inertiajs/react';
import { flexRender, useTable } from '@tanstack/react-table';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { ListingTable } from '@/components/data-table/listing-table';
import {
    columnCellAnimation,
    columnWidthAnimation,
    rowAnimationDelay,
    scrollToNewColumn,
    useColumnTransition,
} from '@/components/data-table/use-column-transition';
import type { ColumnVisibility } from '@/components/data-table/use-column-visibility';
import {
    memberCellClass,
    memberHeadCellClass,
    memberStickyLeftBodyClass,
    memberStickyLeftHeadClass,
    memberStickyRightBodyClass,
    memberStickyRightHeadClass,
} from '@/components/members/member-table-cells';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { memberProfileUrl } from './helpers';
import { columnLayout } from './table-columns';
import type {
    LevelOption,
    MasterOption,
    MemberStatusScope,
    PaginatedMembers,
} from './types';
import { membersTableFeatures, useMemberColumns } from './use-member-columns';

function headClass(columnId: string, isPinned: boolean): string {
    return cn(
        memberHeadCellClass,
        isPinned && memberStickyLeftHeadClass,
        columnId === 'actions' && memberStickyRightHeadClass,
    );
}

function cellClass(columnId: string, isPinned: boolean): string {
    return cn(
        memberCellClass,
        columnId === 'sno' &&
            'text-center font-mono text-muted-foreground tabular-nums',
        isPinned && memberStickyLeftBodyClass,
        columnId === 'actions' && memberStickyRightBodyClass,
    );
}

export function MembersTable({
    members,
    ranks,
    levels,
    statusScope,
    hasFilters,
    columnVisibility,
    rowSelection,
    onRowSelectionChange,
    onQuickView,
}: {
    members: PaginatedMembers;
    ranks: MasterOption[];
    levels: LevelOption[];
    statusScope: MemberStatusScope;
    hasFilters: boolean;
    columnVisibility: ColumnVisibility;
    rowSelection: RowSelectionState;
    onRowSelectionChange: OnChangeFn<RowSelectionState>;
    onQuickView: (id: number) => void;
}) {
    const { t } = useTranslation();
    const columns = useMemberColumns({
        firstRowNumber: members.from ?? 1,
        ranks,
        levels,
        statusScope,
        onQuickView,
    });
    const { rendered, phaseOf } = useColumnTransition(columnVisibility);
    const layout = columnLayout(rendered, phaseOf);
    const { minWidth, pinnedLeft, tableVisibility } = layout;
    const table = useTable({
        features: membersTableFeatures,
        data: members.data,
        columns,
        getRowId: (row) => String(row.id),
        state: { rowSelection, columnVisibility: tableVisibility },
        onRowSelectionChange,
    });
    const rows = table.getRowModel().rows;

    return (
        <ListingTable
            minWidth={minWidth}
            className="transition-[min-width] duration-220 ease-out motion-reduce:transition-none"
        >
            <colgroup>
                {layout.columns.map(({ id, width }) => (
                    <col
                        key={id}
                        style={{ width }}
                        // The flexible column has no width to animate, so it only fades.
                        className={
                            width === undefined
                                ? undefined
                                : columnWidthAnimation(phaseOf(id))
                        }
                    />
                ))}
            </colgroup>
            <TableHeader className="sticky top-0 z-20">
                {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow
                        key={headerGroup.id}
                        className="hover:bg-transparent"
                    >
                        {headerGroup.headers.map((header) => (
                            <TableHead
                                key={header.id}
                                ref={
                                    phaseOf(header.column.id) === 'entering'
                                        ? scrollToNewColumn
                                        : undefined
                                }
                                style={{ left: pinnedLeft[header.column.id] }}
                                className={cn(
                                    headClass(
                                        header.column.id,
                                        header.column.id in pinnedLeft,
                                    ),
                                    columnCellAnimation(
                                        phaseOf(header.column.id),
                                    ),
                                )}
                            >
                                {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext(),
                                )}
                            </TableHead>
                        ))}
                    </TableRow>
                ))}
            </TableHeader>
            <TableBody>
                {rows.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={layout.columns.length}
                            className="py-12 text-center text-muted-foreground"
                        >
                            {hasFilters
                                ? t('No members match your filters.')
                                : t('No members yet.')}
                        </TableCell>
                    </TableRow>
                )}
                {rows.map((row) => (
                    <TableRow
                        key={row.id}
                        data-state={
                            row.getIsSelected() ? 'selected' : undefined
                        }
                        className="cursor-pointer"
                        onClick={() =>
                            router.visit(
                                memberProfileUrl(row.original, statusScope),
                            )
                        }
                    >
                        {row.getVisibleCells().map((cell) => (
                            <TableCell
                                key={cell.id}
                                style={{
                                    left: pinnedLeft[cell.column.id],
                                    animationDelay: rowAnimationDelay(
                                        phaseOf(cell.column.id),
                                        row.index,
                                    ),
                                }}
                                className={cn(
                                    cellClass(
                                        cell.column.id,
                                        cell.column.id in pinnedLeft,
                                    ),
                                    columnCellAnimation(
                                        phaseOf(cell.column.id),
                                    ),
                                )}
                            >
                                {flexRender(
                                    cell.column.columnDef.cell,
                                    cell.getContext(),
                                )}
                            </TableCell>
                        ))}
                    </TableRow>
                ))}
            </TableBody>
        </ListingTable>
    );
}
