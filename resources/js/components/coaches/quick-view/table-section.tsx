import { Fragment } from 'react';
import type { ReactNode } from 'react';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { QuickViewSection } from '@/components/shared/quick-view-section';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

type Row = { id: number; cells: ReactNode[] };

export type RowGroup = { label?: string; rows: Row[] };

/** Titled table with numbered rows. Shows nothing when there are no rows. */
export function TableSection({
    title,
    headings,
    groups,
}: {
    title: string;
    headings: string[];
    groups: RowGroup[];
}) {
    if (groups.every((group) => group.rows.length === 0)) {
        return null;
    }

    return (
        <QuickViewSection title={title}>
            <Table>
                <TableHeader>
                    <TableRow>
                        <SerialHead />
                        {headings.map((heading) => (
                            <TableHead key={heading}>{heading}</TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {groups.map((group, groupIndex) => (
                        <Fragment key={groupIndex}>
                            {group.label && (
                                <TableRow>
                                    <TableCell
                                        colSpan={headings.length + 1}
                                        className="text-xs font-semibold tracking-wide text-muted-foreground uppercase"
                                    >
                                        {group.label}
                                    </TableCell>
                                </TableRow>
                            )}
                            {group.rows.map((row, index) => (
                                <TableRow key={row.id}>
                                    <SerialCell number={index + 1} />
                                    {row.cells.map((cell, cellIndex) => (
                                        <TableCell key={cellIndex}>
                                            {cell}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </Fragment>
                    ))}
                </TableBody>
            </Table>
        </QuickViewSection>
    );
}
