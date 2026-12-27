import type { ReactNode } from 'react';

/** Card of an overview tab, holding its `DetailSection`s. */
export function DetailCard({ children }: { children: ReactNode }) {
    return (
        <div className="space-y-6 rounded-xl border bg-card p-6">
            {children}
        </div>
    );
}

/**
 * Titled part of an overview tab. All profiles use the same order: Identity,
 * Contact, Service, Sports, Notes.
 */
export function DetailSection({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <section className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            {children}
        </section>
    );
}

/** Grid for `DetailItem`s. Wide screens get more columns instead of wider ones. */
export function DetailGrid({ children }: { children: ReactNode }) {
    return (
        <dl className="grid grid-cols-[repeat(auto-fill,minmax(min(16rem,100%),1fr))] gap-x-8 gap-y-5">
            {children}
        </dl>
    );
}
