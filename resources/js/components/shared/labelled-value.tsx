import type { ReactNode } from 'react';

/** Small label with its value below, for the detail pages. */
export function LabelledValue({
    label,
    value,
}: {
    label: string;
    value: ReactNode;
}) {
    return (
        <div className="space-y-1">
            <div className="text-xs font-medium text-muted-foreground">
                {label}
            </div>
            <div className="text-sm">{value}</div>
        </div>
    );
}
