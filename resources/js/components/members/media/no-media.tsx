import { Images } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';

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
            <Images className="size-10 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
                {filtered
                    ? t('No photos match the current filters.')
                    : t(
                          'No photos yet. Upload them here, or from an event for tournament photos.',
                      )}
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
