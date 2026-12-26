import { flexRender } from '@tanstack/react-table';
import type { ReactTable, RowData } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import {
    coachCellClass,
    coachHeadCellClass,
    stickyBodyCellClass,
    stickyHeadCellClass,
    teamGroupEndClass,
} from '@/components/coaches/coach-table-cells';
import type { CoachTableFeatures } from '@/components/coaches/coach-table-features';
import { ListingTable } from '@/components/data-table/listing-table';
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
    columnWidths,
    minWidth,
    stickyLeft,
    hasActiveFilters,
    isGroupEnd = () => false,
}: {
    table: ReactTable<CoachTableFeatures, Row>;
    /** The `<col>` elements, in column order. */
    columnWidths: ReactNode;
    minWidth: number;
    /** Left offset of the columns that stay in view when scrolling sideways. */
    stickyLeft: Record<string, number | undefined>;
    hasActiveFilters: boolean;
    /** Rows that close a team, which get a stronger line below them. */
    isGroupEnd?: (row: Row, nextRow: Row | undefined) => boolean;
}) {
    const { t } = useTranslation();
    const rows = table.getRowModel().rows;

    return (
        <ListingTable minWidth={minWidth}>
            <colgroup>{columnWidths}</colgroup>
            <TableHeader className="sticky top-0 z-20">
                {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow
                        key={headerGroup.id}
                        className="hover:bg-transparent"
                    >
                        {headerGroup.headers.map((header) => (
                            <TableHead
                                key={header.id}
                                style={{ left: stickyLeft[header.column.id] }}
                                className={cn(
                                    coachHeadCellClass,
                                    header.column.id === 'sno' && 'text-center',
                                    stickyLeft[header.column.id] !==
                                        undefined && stickyHeadCellClass,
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
                                        style={{
                                            left: stickyLeft[cell.column.id],
                                        }}
                                        className={cn(
                                            coachCellClass,
                                            cell.column.id === 'sno' &&
                                                'text-center font-semibold text-muted-foreground tabular-nums',
                                            cell.column.id === 'sport' &&
                                                'font-medium',
                                            (endsGroup ||
                                                cell.getRowSpan() > 1) &&
                                                teamGroupEndClass,
                                            stickyLeft[cell.column.id] !==
                                                undefined &&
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
