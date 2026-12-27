import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { DetailRow } from './describe-assignment';

/** Labels and values of one group of details, inside a cell of the list. */
export function DetailTable({
    rows,
    labelWidth,
    renderValue = (row) => row.value,
}: {
    rows: DetailRow[];
    labelWidth: string;
    renderValue?: (row: DetailRow) => ReactNode;
}) {
    return (
        <table className="w-full border-separate border-spacing-0 border border-muted/40 text-xs">
            <tbody>
                {rows.map((row, index) => {
                    const isLast = index === rows.length - 1;

                    return (
                        <tr key={row.key}>
                            <td
                                className={cn(
                                    'border-r border-b border-muted/40 bg-muted/20 px-2 py-1 text-muted-foreground',
                                    labelWidth,
                                    isLast && 'border-b-0',
                                )}
                            >
                                {row.label}
                            </td>
                            <td
                                className={cn(
                                    'border-b border-muted/40 px-2 py-1',
                                    isLast && 'border-b-0',
                                )}
                            >
                                {renderValue(row)}
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}
