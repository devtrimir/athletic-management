import { Deferred } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { PrintSection } from '@/components/print/profile/print-section';
import { Skeleton } from '@/components/ui/skeleton';
import type { MemberPrintPreviewProps } from './types';

export { PrintSection };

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
