import { flexRender } from '@tanstack/react-table';
import type { ReactTable, RowData } from '@tanstack/react-table';
import {
    coachCellClass,
    coachHeadCellClass,
    stickyBodyCellClass,
    stickyHeadCellClass,
    teamGroupEndClass,
} from '@/components/coaches/coach-table-cells';
import type { PinnedColumn } from '@/components/coaches/coach-table-cells';
import type { CoachTableFeatures } from '@/components/coaches/coach-table-features';
import { ListingTable } from '@/components/data-table/listing-table';
import { pinnedStyle } from '@/components/data-table/table-primitives';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

/** Head and body shared by the active and inactive coach tables. */
export function CoachTableGrid<Row extends RowData>({
    table,
    pinnedColumns,
    hasActiveFilters,
    isGroupEnd = () => false,
}: {
    table: ReactTable<CoachTableFeatures, Row>;
    /** The columns that stay in view when scrolling sideways. */
    pinnedColumns: Record<string, PinnedColumn | undefined>;
    hasActiveFilters: boolean;
    /** Rows that close a team, which get a stronger line below them. */
    isGroupEnd?: (row: Row, nextRow: Row | undefined) => boolean;
}) {
    const { t } = useTranslation();
    const pinStyle = (columnId: string) => {
        const pinned = pinnedColumns[columnId];

        return pinned && pinnedStyle(pinned.left, pinned.width);
    };
    const rows = table.getRowModel().rows;

    return (
        <ListingTable>
            <TableHeader className="sticky top-0 z-20">
                {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow
                        key={headerGroup.id}
                        className="hover:bg-transparent"
                    >
                        {headerGroup.headers.map((header) => (
                            <TableHead
                                key={header.id}
                                style={pinStyle(header.column.id)}
                                className={cn(
                                    coachHeadCellClass,
                                    header.column.id === 'sno' && 'text-center',
                                    pinnedColumns[header.column.id] &&
                                        stickyHeadCellClass,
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
                            colSpan={table.getAllLeafColumns().length}
                            className="py-12 text-center text-muted-foreground"
                        >
                            {hasActiveFilters
                                ? t('No coaches match your filters.')
                                : t('No coaches yet.')}
                        </TableCell>
                    </TableRow>
                )}
                {rows.map((row, index) => {
                    const endsGroup = isGroupEnd(
                        row.original,
                        rows[index + 1]?.original,
                    );

                    return (
                        <TableRow
                            // A coach in two teams has two rows with one id, so ticking one ticks both.
                            key={`${row.id}-${row.index}`}
                            data-state={
                                row.getIsSelected() ? 'selected' : undefined
                            }
                        >
                            {row
                                .getVisibleCells()
                                .filter((cell) => !cell.getIsCovered())
                                .map((cell) => (
                                    <TableCell
                                        key={cell.id}
                                        rowSpan={cell.getRowSpan()}
                                        style={pinStyle(cell.column.id)}
                                        className={cn(
                                            coachCellClass,
                                            cell.column.id === 'sno' &&
                                                'text-center font-semibold text-muted-foreground tabular-nums',
                                            cell.column.id === 'sport' &&
                                                'font-medium',
                                            (endsGroup ||
                                                cell.getRowSpan() > 1) &&
                                                teamGroupEndClass,
                                            pinnedColumns[cell.column.id] &&
                                                stickyBodyCellClass,
                                        )}
                                    >
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext(),
                                        )}
                                    </TableCell>
                                ))}
                        </TableRow>
                    );
                })}
            </TableBody>
        </ListingTable>
    );
}
