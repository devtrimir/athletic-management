import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/hooks/use-translation';

export function MediaTabSkeleton() {
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <Skeleton className="h-8 w-32 rounded-full" />
                <Skeleton className="h-8 w-28 rounded-full" />
                <Skeleton className="h-8 w-28 rounded-full" />
            </div>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                    <Skeleton
                        key={index}
                        className="aspect-square rounded-lg"
                    />
                ))}
            </div>
        </div>
    );
}

export function NoMedia({
    filtered,
    onClearFilters,
}: {
    filtered: boolean;
    onClearFilters: () => void;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed py-16 text-center">
            <div className="text-4xl">📷</div>
            <p className="text-sm text-muted-foreground">
                {filtered
                    ? t('No photos match the current filters.')
                    : t('No photos yet. Upload photos from the Events page.')}
            </p>
            {filtered && (
                <button
                    type="button"
                    onClick={onClearFilters}
                    className="text-xs text-primary hover:underline"
                >
                    {t('Clear filters')}
                </button>
            )}
        </div>
    );
}
