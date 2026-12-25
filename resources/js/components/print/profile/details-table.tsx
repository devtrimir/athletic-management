import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { hasPrintableValue } from '@/lib/print-values';
import type { TranslateLabel } from './print-table';

export type DetailRow = { label: string; value: ReactNode };

/** Label and value pairs, leaving out the empty ones. */
export function DetailsTable({
    rows,
    translateLabel,
}: {
    rows: DetailRow[];
    translateLabel?: TranslateLabel;
}) {
    const { t } = useTranslation();
    const translate = translateLabel ?? t;
    const visibleRows = rows.filter((row) => hasPrintableValue(row.value));

    return (
        <div className="overflow-hidden rounded-md border print:rounded-sm">
            <table className="w-full text-xs">
                <tbody className="print:text-[10px]">
                    {visibleRows.map((row) => (
                        <tr
                            key={row.label}
                            className="border-t first:border-t-0"
                        >
                            <th className="w-1/3 bg-muted/30 p-2 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase print:py-1 print:text-[9px]">
                                {translate(row.label)}
                            </th>
                            <td className="p-2 text-foreground print:py-1">
                                {row.value}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
