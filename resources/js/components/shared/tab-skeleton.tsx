import { Skeleton } from '@/components/ui/skeleton';

/** Placeholder rows shown while a tab's data loads. */
export function TabSkeleton({
    rows = 3,
    rowClassName = 'h-12 w-full',
    className = 'space-y-2',
}: {
    rows?: number;
    rowClassName?: string;
    className?: string;
}) {
    return (
        <div className={className}>
            {Array.from({ length: rows }, (_, index) => (
                <Skeleton key={index} className={rowClassName} />
            ))}
        </div>
    );
}
