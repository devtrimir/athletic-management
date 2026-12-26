import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { useAchievementFilters } from './use-achievement-filters';

/** The active filters, with the buttons that change or clear them. */
export function AchievementFilterBar({
    state,
    chips,
}: {
    state: ReturnType<typeof useAchievementFilters>;
    chips: string[];
}) {
    const { t } = useTranslation();
    const { filters } = state;

    return (
        <div className="sticky top-3 z-10 rounded-xl border bg-card/95 p-3 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/85">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-1 flex-wrap gap-1.5 text-xs text-muted-foreground">
                    <span className="rounded-md border bg-white px-2 py-1">
                        {t('Session')}:{' '}
                        {filters.session === 'current'
                            ? t('Current')
                            : filters.session === 'all'
                              ? t('All sessions')
                              : filters.session}
                    </span>
                    {chips.map((chip) => (
                        <span
                            key={chip}
                            className="rounded-md border bg-white px-2 py-1"
                        >
                            {chip}
                        </span>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 border-slate-200 bg-white shadow-sm"
                        onClick={state.openDialog}
                    >
                        {t('Filters')}
                        {chips.length > 0 ? ` (${chips.length})` : ''}
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8"
                        onClick={state.clearFilters}
                    >
                        {t('Clear filters')}
                    </Button>
                </div>
            </div>
        </div>
    );
}
