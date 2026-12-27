import AlertError from '@/components/alert-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { Member } from '../types';
import { EventStep } from './event-step';
import { ResultStep } from './result-step';
import { TournamentStep } from './tournament-step';
import type { QuickAddOptions } from './types';
import { useQuickAddAchievement } from './use-quick-add-achievement';

export function QuickAddAchievementDialog({
    member,
    options,
    open,
    onOpenChange,
}: {
    member: Member;
    options: QuickAddOptions;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();
    const quickAdd = useQuickAddAchievement(member, options, () =>
        onOpenChange(false),
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="w-[98vw] max-w-[95rem] sm:max-w-[95rem]"
                aria-describedby={undefined}
            >
                <DialogHeader>
                    <DialogTitle>{t('Add achievement')}</DialogTitle>
                </DialogHeader>
                {Object.keys(quickAdd.errors).length > 0 ? (
                    <AlertError
                        errors={Object.values(quickAdd.errors)}
                        title={t('Please fix these errors before saving.')}
                    />
                ) : null}

                <div className="space-y-5">
                    <TournamentStep quickAdd={quickAdd} options={options} />

                    <EventStep quickAdd={quickAdd} />

                    <ResultStep quickAdd={quickAdd} />
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        {t('Cancel')}
                    </Button>
                    <Button
                        disabled={quickAdd.saving}
                        onClick={quickAdd.submit}
                    >
                        {quickAdd.saving ? t('Saving...') : t('Save')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
