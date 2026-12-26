import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { hasPrintableValue } from '@/lib/print-values';
import { cn } from '@/lib/utils';

export type DetailRow = { label: string; value: ReactNode };

/** Label and value pairs, leaving out the empty ones. */
export function DetailsTable({
    rows,
    bordered = false,
}: {
    rows: DetailRow[];
    /** Lines around every cell and tighter rows, like the tables of the coach print. */
    bordered?: boolean;
}) {
    const { t } = useTranslation();
    const cellClass = bordered ? 'border p-1.5 print:py-0.5' : 'p-2 print:py-1';
    const visibleRows = rows.filter((row) => hasPrintableValue(row.value));

    if (visibleRows.length === 0) {
        return null;
    }

    return (
        <div className="overflow-hidden rounded-md border print:rounded-sm">
            <table
                className={cn('w-full text-xs', bordered && 'border-collapse')}
            >
                <tbody className="print:text-[10px]">
                    {visibleRows.map((row) => (
                        <tr
                            key={row.label}
                            className="border-t first:border-t-0"
                        >
                            <th
                                className={cn(
                                    'w-1/3 bg-muted/30 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase print:text-[9px]',
                                    cellClass,
                                )}
                            >
                                {t(row.label)}
                            </th>
                            <td className={cn('text-foreground', cellClass)}>
                                {row.value}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
