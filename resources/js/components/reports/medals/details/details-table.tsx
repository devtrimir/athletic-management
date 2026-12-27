import { Fragment } from 'react';
import {
    ListingColumnHeads,
    SectionRow,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import { rowSpans } from '@/components/data-table/row-spans';
import type { RowSpan } from '@/components/data-table/row-spans';
import { ListingCell } from '@/components/data-table/table-primitives';
import { MedalBadge } from '@/components/shared/medal-badge';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import type { ReportColumn } from '../../show/types';
import type { MedalRow } from '../types';

/** The medals of one page. The players of a team share the cells of their medal. */
export function DetailsTable({
    rows,
    columns,
    onOpen,
}: {
    rows: MedalRow[];
    columns: ReportColumn[];
    onOpen: (row: MedalRow) => void;
}) {
    const spans = rowSpans(rows.map(({ number }) => String(number)));

    return (
        <ListingTable>
            <TableHeader className="sticky top-0 z-20">
                <TableRow className="hover:bg-transparent">
                    <ListingColumnHeads />
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map((row, index) => (
                    <Fragment key={`${row.id}-${row.member.id}`}>
                        {row.section !== rows[index - 1]?.section && (
                            <SectionRow>{row.section}</SectionRow>
                        )}
                        <MedalTableRow
                            row={row}
                            span={spans[index]}
                            columns={columns}
                            onOpen={onOpen}
                        />
                    </Fragment>
                ))}
            </TableBody>
        </ListingTable>
    );
}

function MedalTableRow({
    row,
    span,
    columns,
    onOpen,
}: {
    row: MedalRow;
    /** Rows of the medal; undefined when the row above has its cells already. */
    span: RowSpan;
    columns: ReportColumn[];
    onOpen: (row: MedalRow) => void;
}) {
    const shownColumns = columns.filter(
        ({ shared }) => !shared || span !== undefined,
    );

    return (
        <TableRow
            className="group/row cursor-pointer"
            onClick={() => onOpen(row)}
        >
            {span !== undefined && (
                <ListingCell
                    column="sno"
                    rowSpan={span}
                    className="text-center text-muted-foreground tabular-nums"
                >
                    {row.number}
                </ListingCell>
            )}
            {shownColumns.map(({ key, type, shared, required }) => (
                <ListingCell
                    key={key}
                    column={key}
                    rowSpan={shared ? span : undefined}
                    className={required ? 'font-medium' : undefined}
                >
                    {type === 'medal' ? (
                        <MedalBadge medal={row.medal_type} />
                    ) : (
                        (row.cells[key] ?? '-')
                    )}
                </ListingCell>
            ))}
        </TableRow>
    );
}
