import { flexRender } from '@tanstack/react-table';
import type { ReactTable, RowData } from '@tanstack/react-table';
import type { CoachTableFeatures } from '@/components/coaches/coach-table-features';
import { EmptyRow } from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import {
    ListingCell,
    ListingHead,
} from '@/components/data-table/table-primitives';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

const TEAM_GROUP_END_CLASS = 'border-b-border';

/** Head and body shared by the active and inactive coach tables. */
export function CoachTableGrid<Row extends RowData>({
    table,
    hasActiveFilters,
    isGroupEnd = () => false,
}: {
    table: ReactTable<CoachTableFeatures, Row>;
    hasActiveFilters: boolean;
    /** Rows that close a team, which get a stronger line below them. */
    isGroupEnd?: (row: Row, nextRow: Row | undefined) => boolean;
}) {
    const { t } = useTranslation();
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
                            <ListingHead
                                key={header.id}
                                column={header.column.id}
                            >
                                {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext(),
                                )}
                            </ListingHead>
                        ))}
                    </TableRow>
                ))}
            </TableHeader>
            <TableBody>
                {rows.length === 0 && (
                    <EmptyRow>
                        {hasActiveFilters
                            ? t('No coaches match your filters.')
                            : t('No coaches yet.')}
                    </EmptyRow>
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
                                    <ListingCell
                                        key={cell.id}
                                        rowSpan={cell.getRowSpan()}
                                        column={cell.column.id}
                                        className={cn(
                                            cell.column.id === 'sno' &&
                                                'text-center font-semibold text-muted-foreground tabular-nums',
                                            cell.column.id === 'sport' &&
                                                'font-medium',
                                            (endsGroup ||
                                                cell.getRowSpan() > 1) &&
                                                TEAM_GROUP_END_CLASS,
                                        )}
                                    >
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext(),
                                        )}
                                    </ListingCell>
                                ))}
                        </TableRow>
                    );
                })}
            </TableBody>
        </ListingTable>
    );
}
