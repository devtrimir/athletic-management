import { CheckCircle2, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { medalEmoji } from '@/lib/medals';
import type { PromotionForm } from './use-promotion-form';

/** Chips for the chosen events, or a reminder that at least one is needed. */
export function SelectedEvidence({
    promotionForm,
}: {
    promotionForm: PromotionForm;
}) {
    const { t } = useTranslation();
    const { options, selected, setEventsSelected, clearSelected } =
        promotionForm;

    if (selected.length === 0) {
        return (
            <div className="rounded-md border border-amber-200 bg-amber-50/70 p-2.5 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
                ⚠{' '}
                {t(
                    'At least one tournament achievement must be selected as justification.',
                )}
            </div>
        );
    }

    return (
        <div className="rounded-md border border-primary/20 bg-primary/5 p-2.5">
            <div className="mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <CheckCircle2 className="size-3.5 text-primary" />
                    <span>{t('Selected evidence')}</span>
                    <Badge variant="default" className="h-4 px-1.5 text-[10px]">
                        {selected.length}
                    </Badge>
                </span>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={clearSelected}
                    className="h-5 px-1.5 text-[11px] text-muted-foreground hover:text-destructive"
                >
                    {t('Clear all')}
                </Button>
            </div>
            <div className="flex max-h-20 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {selected.map((key) => {
                    // An event outside the chosen session is not in the options.
                    const option = options.find((item) => item.key === key);

                    return (
                        <span
                            key={key}
                            className="inline-flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium shadow-2xs"
                        >
                            <span>{medalEmoji(option?.medalType)}</span>
                            <span className="max-w-[160px] truncate text-foreground">
                                {option?.eventName ?? key}
                            </span>
                            <span className="max-w-[120px] truncate text-[10px] text-muted-foreground">
                                (
                                {option?.tournamentName ??
                                    t('Recorded tournament')}
                                )
                            </span>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setEventsSelected([key], false);
                                }}
                                className="ml-0.5 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                aria-label={t('Remove')}
                            >
                                <X className="size-3" />
                            </button>
                        </span>
                    );
                })}
            </div>
        </div>
    );
}
