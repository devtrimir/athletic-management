import type { ReactNode } from 'react';
import { hasPrintableValue } from '@/lib/print-values';

export function DetailStack({
    items,
}: {
    items: { label: string; value: ReactNode; muted?: boolean }[];
}) {
    const visibleItems = items.filter((item) => hasPrintableValue(item.value));

    if (visibleItems.length === 0) {
        return null;
    }

    return (
        <table className="w-full border-collapse overflow-hidden rounded-sm border border-border/70 bg-background text-xs leading-4 print:text-[9px]">
            <tbody>
                {visibleItems.map((item) => (
                    <tr key={item.label} className="border-b last:border-b-0">
                        <th className="w-36 border border-r bg-muted/30 px-1.5 py-1 text-left align-middle font-medium text-muted-foreground print:w-28 print:px-1.5 print:py-0.5">
                            {item.label}
                        </th>
                        <td
                            className={
                                item.muted
                                    ? 'border px-1.5 py-1 align-middle break-words text-muted-foreground print:px-1.5 print:py-0.5'
                                    : 'border px-1.5 py-1 align-middle break-words text-foreground print:px-1.5 print:py-0.5'
                            }
                        >
                            {item.value}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
