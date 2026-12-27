import type { ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/** Placeholder while the connected records load, then the error or the content. */
export function ImpactContent({
    loading,
    skeletonHeights,
    error,
    children,
}: {
    loading: boolean;
    skeletonHeights: string[];
    error: string | null;
    children: ReactNode;
}) {
    if (loading) {
        return (
            <div className="space-y-3">
                {skeletonHeights.map((height, index) => (
                    <Skeleton
                        key={index}
                        className={`${height} w-full rounded-md`}
                    />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
                {error}
            </div>
        );
    }

    return children;
}
