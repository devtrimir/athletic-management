import { ChevronDown, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Table, TableCell, TableRow } from '@/components/ui/table';
import type { MedalType } from '@/lib/medals';
import { cn } from '@/lib/utils';

const MEDAL_CLASSES: Record<MedalType, string> = {
    GOLD: 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200',
    SILVER: 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200',
    BRONZE: 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950/30 dark:text-orange-200',
    MERIT: 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-200',
};

export function MedalBadge({
    medal,
    className,
    children,
}: {
    medal: MedalType;
    className?: string;
    children: ReactNode;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium',
                MEDAL_CLASSES[medal],
                className,
            )}
        >
            {children}
        </span>
    );
}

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
