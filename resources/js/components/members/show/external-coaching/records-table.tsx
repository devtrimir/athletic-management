import type { ReactNode } from 'react';
import { SerialHead } from '@/components/data-table/table-primitives';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

/** The frame, the headings and the empty text that the tables of this tab share. */
export function RecordsTable({
    headings,
    emptyText,
    scrolls = false,
    children,
}: {
    /** Without the serial number, which every table starts with. */
    headings: string[];
    emptyText: string;
    /** A long list scrolls below its headings instead of making the page longer. */
    scrolls?: boolean;
    children: ReactNode[];
}) {
    return (
        <div
            className={cn(
                'overflow-hidden rounded-lg border',
                scrolls && '[&>[data-slot=table-container]]:max-h-80',
            )}
        >
            <Table>
                <TableHeader
                    className={cn(scrolls && 'sticky top-0 z-10 bg-card')}
                >
                    <TableRow>
                        <SerialHead />
                        {headings.map((heading) => (
                            <TableHead key={heading}>{heading}</TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {children.length > 0 ? (
                        children
                    ) : (
                        <TableRow>
                            <TableCell
                                colSpan={headings.length + 1}
                                className="py-10 text-center text-muted-foreground"
                            >
                                {emptyText}
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
