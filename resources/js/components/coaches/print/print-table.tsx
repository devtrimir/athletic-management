import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Bordered table of a print section. `head` holds the header cells. */
export function PrintTable({
    head,
    children,
}: {
    head: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="overflow-hidden rounded-md border print:rounded-sm">
            <table className="w-full border-collapse text-xs">
                <thead className="bg-muted/40 text-left text-xs tracking-wide text-muted-foreground uppercase print:text-[9px]">
                    <tr>{head}</tr>
                </thead>
                <tbody className="divide-y print:text-[10px]">{children}</tbody>
            </table>
        </div>
    );
}

export function HeadCell({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <th className={cn('border p-1.5 align-middle', className)}>
            {children}
        </th>
    );
}

export function SerialCell({
    number,
    className,
}: {
    number: number;
    className?: string;
}) {
    return (
        <td
            className={cn(
                'border p-1.5 text-xs font-medium text-muted-foreground print:p-1',
                className,
            )}
        >
            {number}
        </td>
    );
}

/** Small body text. Shows a dash when there is no value. */
export function TextCell({
    rowSpan,
    className,
    children,
}: {
    rowSpan?: number;
    className?: string;
    children: ReactNode;
}) {
    return (
        <td
            rowSpan={rowSpan}
            className={cn(
                'border p-1.5 align-middle text-xs text-foreground print:p-1 print:text-[9px]',
                className,
            )}
        >
            {children || '—'}
        </td>
    );
}

export function ResultCell({ children }: { children: ReactNode }) {
    return (
        <td className="border p-1.5 align-middle print:p-1">
            <div className="text-xs leading-4 font-semibold text-foreground print:text-[9px]">
                {children || '—'}
            </div>
        </td>
    );
}
