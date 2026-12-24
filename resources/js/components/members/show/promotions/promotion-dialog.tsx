import {
    Award,
    CheckCircle2,
    Coins,
    Loader2,
    Pencil,
    Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { DocumentField } from './document-field';
import { EvidencePicker } from './evidence-picker';
import { RankFields } from './rank-fields';
import { RewardFields } from './reward-fields';
import type {
    PromotionMode,
    PromotionRecord,
    PromotionsContext,
} from './types';
import { usePromotionForm } from './use-promotion-form';
import type { PromotionForm } from './use-promotion-form';

const FORM_ID = 'promotion-dialog-form';
const DESCRIPTION_ID = 'promotion-dialog-description';

/** Adds a promotion or cash reward, or edits the given record. */
export function PromotionDialog({
    context,
    promotion,
    mode,
}: {
    context: PromotionsContext;
    promotion?: PromotionRecord;
    mode: PromotionMode;
}) {
    const { t } = useTranslation();
    const promotionForm = usePromotionForm(context, mode, promotion);
    const { isReward, open, changeOpen, submit, form } = promotionForm;

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogTrigger asChild>
                {promotion ? (
                    <Button variant="outline" size="sm">
                        <Pencil className="mr-1.5 size-3.5" />
                        {t('Edit')}
                    </Button>
                ) : (
                    <Button size="sm">
                        <Plus className="mr-1.5 size-3.5" />
                        {isReward ? t('Add cash reward') : t('Add promotion')}
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent
                className="flex max-h-[92vh] flex-col gap-0 overflow-hidden p-0 shadow-2xl sm:max-w-4xl"
                aria-describedby={DESCRIPTION_ID}
            >
                <PromotionDialogHeader
                    isReward={isReward}
                    isEditing={Boolean(promotion)}
                />
                <form
                    id={FORM_ID}
                    onSubmit={submit}
                    className="flex-1 space-y-5 overflow-y-auto p-6"
                >
                    {isReward ? (
                        <RewardFields form={form} />
                    ) : (
                        <RankFields promotionForm={promotionForm} />
                    )}
                    <EvidencePicker promotionForm={promotionForm} />
                    <DocumentField promotionForm={promotionForm} />
                </form>
                <PromotionDialogFooter promotionForm={promotionForm} />
            </DialogContent>
        </Dialog>
    );
}

function PromotionDialogHeader({
    isReward,
    isEditing,
}: {
    isReward: boolean;
    isEditing: boolean;
}) {
    const { t } = useTranslation();
    const Icon = isReward ? Coins : Award;
    const iconClass = isReward
        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
        : 'bg-primary/10 text-primary';
    const rewardTitle = isEditing
        ? t('Edit cash reward')
        : t('Record cash reward');
    const promotionTitle = isEditing
        ? t('Edit promotion')
        : t('Record promotion');

    return (
        <DialogHeader className="shrink-0 border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
                <div
                    className={`flex size-10 items-center justify-center rounded-lg ${iconClass}`}
                >
                    <Icon className="size-5" />
                </div>
                <div>
                    <DialogTitle className="text-base font-bold sm:text-lg">
                        {isReward ? rewardTitle : promotionTitle}
                    </DialogTitle>
                    <DialogDescription
                        id={DESCRIPTION_ID}
                        className="mt-0.5 text-xs text-muted-foreground"
                    >
                        {isReward
                            ? t(
                                  'Record sanctioned cash reward for meritorious tournament performance.',
                              )
                            : t(
                                  'Promote member to a higher rank based on verified tournament achievements.',
                              )}
                    </DialogDescription>
                </div>
            </div>
        </DialogHeader>
    );
}

function PromotionDialogFooter({
    promotionForm,
}: {
    promotionForm: PromotionForm;
}) {
    const { t } = useTranslation();
    const { isReward, promotion, selected, isSubmitting, close } =
        promotionForm;
    const rewardLabel = promotion
        ? t('Save cash reward')
        : t('Add cash reward');
    const promotionLabel = promotion ? t('Save changes') : t('Save promotion');

    return (
        <DialogFooter className="flex shrink-0 items-center justify-between gap-3 border-t bg-muted/20 px-6 py-3.5 sm:justify-between">
            <div className="text-xs text-muted-foreground">
                {selected.length > 0 ? (
                    <span className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="size-3.5" />
                        {selected.length}{' '}
                        {t('achievement(s) attached as evidence')}
                    </span>
                ) : (
                    <span className="text-muted-foreground">
                        {t('Select evidence to continue')}
                    </span>
                )}
            </div>
            <div className="flex items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    onClick={close}
                    disabled={isSubmitting}
                >
                    {t('Cancel')}
                </Button>
                <Button
                    type="submit"
                    form={FORM_ID}
                    disabled={selected.length === 0 || isSubmitting}
                >
                    {isSubmitting && (
                        <Loader2 className="mr-1.5 size-4 animate-spin" />
                    )}
                    {isReward ? rewardLabel : promotionLabel}
                </Button>
            </div>
        </DialogFooter>
    );
}
