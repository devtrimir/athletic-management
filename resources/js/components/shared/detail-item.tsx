import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Small heading with its value below, for use inside a `<dl>`. An empty value shows a dash. */
export function DetailItem({
    label,
    value,
    wide = false,
}: {
    label: string;
    value?: ReactNode;
    /** For longer texts: takes the full width. */
    wide?: boolean;
}) {
    const isEmpty = value === null || value === undefined || value === '';

    return (
        <div
            className={cn('grid content-start gap-1', wide && 'col-span-full')}
        >
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="text-sm break-words whitespace-pre-line">
                {isEmpty ? (
                    <span className="text-muted-foreground">—</span>
                ) : (
                    value
                )}
            </dd>
        </div>
    );
}
