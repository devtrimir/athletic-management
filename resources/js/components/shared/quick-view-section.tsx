import type { ReactNode } from 'react';

/** Titled block used in the quick-view panels. */
export function QuickViewSection({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <div className="border-b py-4 last:border-0">
            <h3 className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {title}
            </h3>
            {children}
        </div>
    );
}
