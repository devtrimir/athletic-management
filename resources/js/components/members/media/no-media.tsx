import { Images } from 'lucide-react';
import { IconTile } from '@/components/shared/color-icon';
import { useTranslation } from '@/hooks/use-translation';

export function NoMedia({
    filtered,
    onClearFilters,
    hasTournamentPhotos,
}: {
    filtered: boolean;
    onClearFilters: () => void;
    hasTournamentPhotos: boolean;
}) {
    const { t } = useTranslation();
    const emptyText = hasTournamentPhotos
        ? t(
              'No photos yet. Upload them here, or from an event for tournament photos.',
          )
        : t('No photos yet.');

    return (
        <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed py-16 text-center">
            <IconTile icon={Images} className="size-14 rounded-full" />
            <p className="text-sm text-muted-foreground">
                {filtered
                    ? t('No photos match the current filters.')
                    : emptyText}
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
