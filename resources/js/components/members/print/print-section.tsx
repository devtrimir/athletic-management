import { Deferred } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import type { MemberPrintPreviewProps } from './types';

export function PrintSection({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <section className="break-inside-avoid rounded-lg border bg-white p-3 shadow-sm print:rounded-none print:border-0 print:p-0 print:shadow-none">
            <h2 className="mb-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase print:mb-1 print:text-[10px] print:text-black">
                {title}
            </h2>
            {children}
        </section>
    );
}

/** Section whose data loads after the page, with a placeholder until it arrives. */
export function DeferredPrintSection({
    title,
    data,
    fallback = <Skeleton className="h-10 w-full" />,
    children,
}: {
    title: string;
    data: keyof MemberPrintPreviewProps;
    fallback?: ReactNode;
    children: ReactNode;
}) {
    return (
        <PrintSection title={title}>
            <Deferred data={data} fallback={fallback}>
                {children}
            </Deferred>
        </PrintSection>
    );
}
