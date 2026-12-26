import type { ReactNode } from 'react';

/** Small heading with its value below, for use inside a `<dl>`. */
export function DetailItem({
    label,
    value,
}: {
    label: string;
    value?: ReactNode;
}) {
    return (
        <div className="grid gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="text-sm">{value ?? ''}</dd>
        </div>
    );
}
