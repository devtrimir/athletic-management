import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { ClassificationFields, ScopeFields } from './achievement-filter-fields';
import type { ParticipationGroup } from './types';
import type { useAchievementFilters } from './use-achievement-filters';

export function AchievementFiltersDialog({
    state,
    participations,
    chips,
}: {
    state: ReturnType<typeof useAchievementFilters>;
    participations: ParticipationGroup[];
    chips: string[];
}) {
    const { t } = useTranslation();
    const {
        draft,
        dialogOpen,
        updateDraft,
        closeDialog,
        applyDraft,
        clearDraft,
    } = state;

    return (
        <Dialog
            open={dialogOpen}
            onOpenChange={(open) => {
                if (!open) {
                    closeDialog();
                }
            }}
        >
            <DialogContent
                className="overflow-hidden p-0 sm:max-w-3xl"
                aria-describedby={undefined}
            >
                <DialogHeader>
                    <div className="border-b bg-muted/30 px-6 py-5">
                        <DialogTitle className="text-base font-semibold">
                            {t('Filters')}
                        </DialogTitle>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t(
                                'Refine post-recruitment achievements without leaving the table.',
                            )}
                        </p>
                    </div>
                </DialogHeader>

                <div className="space-y-5 px-6 py-5">
                    <ScopeFields
                        draft={draft}
                        updateDraft={updateDraft}
                        participations={participations}
                    />

                    <ClassificationFields
                        draft={draft}
                        updateDraft={updateDraft}
                        participations={participations}
                    />

                    {chips.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                            {chips.map((chip) => (
                                <span
                                    key={chip}
                                    className="rounded-md border bg-background px-2.5 py-1 text-xs text-muted-foreground"
                                >
                                    {chip}
                                </span>
                            ))}
                        </div>
                    ) : null}
                </div>

                <DialogFooter className="border-t bg-muted/20 px-6 py-4 sm:justify-between">
                    <Button
                        variant="ghost"
                        onClick={clearDraft}
                        className="sm:mr-auto"
                    >
                        {t('Clear filters')}
                    </Button>
                    <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
                        <Button variant="outline" onClick={closeDialog}>
                            {t('Close')}
                        </Button>
                        <Button onClick={applyDraft}>
                            {t('Apply filters')}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
