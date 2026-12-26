import { ChevronDown, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Table, TableCell, TableRow } from '@/components/ui/table';

export function CompactTable({ children }: { children: ReactNode }) {
    return (
        <Table className="text-xs [&_td]:px-2 [&_td]:py-1.5 [&_th]:px-2 [&_th]:py-1.5">
            {children}
        </Table>
    );
}

/** First cell of a row that opens: an arrow and the row number. */
export function ExpandCell({
    expanded,
    number,
}: {
    expanded: boolean;
    number: number;
}) {
    const Arrow = expanded ? ChevronDown : ChevronRight;

    return (
        <TableCell>
            <div className="flex items-center gap-1.5">
                <Arrow className="h-3.5 w-3.5 text-muted-foreground" />
                {number}
            </div>
        </TableCell>
    );
}

/** Full-width row that holds the table inside an opened row. */
export function NestedRow({
    columnCount,
    children,
}: {
    columnCount: number;
    children: ReactNode;
}) {
    return (
        <TableRow>
            <TableCell colSpan={columnCount} className="bg-muted/20 p-0">
                {children}
            </TableCell>
        </TableRow>
    );
}
