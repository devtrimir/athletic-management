import { Award, CheckCircle2, Coins, Loader2 } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';

/** Icon, title and explanation at the top of the promotion or cash reward dialog. */
export function PromotionDialogHeader({
    isReward,
    isEditing,
    personName,
    promotionDescription,
    descriptionId,
}: {
    isReward: boolean;
    isEditing: boolean;
    /** Added to the title when given. */
    personName?: string;
    promotionDescription: string;
    descriptionId: string;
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
    const title = isReward ? rewardTitle : promotionTitle;

    return (
        <DialogHeader className="shrink-0 border-b bg-muted/20 py-4 pr-12 pl-6">
            <div className="flex items-center gap-3">
                <div
                    className={`flex size-10 items-center justify-center rounded-lg ${iconClass}`}
                >
                    <Icon className="size-5" />
                </div>
                <div>
                    <DialogTitle className="text-base font-bold sm:text-lg">
                        {personName ? `${title} - ${personName}` : title}
                    </DialogTitle>
                    <DialogDescription
                        id={descriptionId}
                        className="mt-0.5 text-xs text-muted-foreground"
                    >
                        {isReward
                            ? t(
                                  'Record sanctioned cash reward for meritorious tournament performance.',
                              )
                            : promotionDescription}
                    </DialogDescription>
                </div>
            </div>
        </DialogHeader>
    );
}

export function PromotionDialogFooter({
    isReward,
    isEditing,
    selectedCount,
    errors,
    isSubmitting,
    formId,
    onCancel,
}: {
    isReward: boolean;
    isEditing: boolean;
    /** Number of chosen events; left out for records that need no evidence. */
    selectedCount?: number;
    /** Problems that no field of the form shows. */
    errors: string[];
    isSubmitting: boolean;
    formId: string;
    onCancel: () => void;
}) {
    const { t } = useTranslation();
    const rewardLabel = isEditing
        ? t('Save cash reward')
        : t('Add cash reward');
    const promotionLabel = isEditing ? t('Save changes') : t('Save promotion');

    return (
        <DialogFooter className="flex shrink-0 items-center justify-between gap-3 border-t bg-muted/20 px-6 py-3.5 sm:justify-between">
            <div className="text-xs text-muted-foreground">
                {errors.map((error) => (
                    <InputError key={error} message={error} />
                ))}
                {selectedCount !== undefined && (
                    <EvidenceCount count={selectedCount} />
                )}
            </div>
            <div className="flex items-center gap-2">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={isSubmitting}
                >
                    {t('Cancel')}
                </Button>
                <Button
                    type="submit"
                    form={formId}
                    disabled={selectedCount === 0 || isSubmitting}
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

function EvidenceCount({ count }: { count: number }) {
    const { t } = useTranslation();

    if (count === 0) {
        return (
            <span className="text-muted-foreground">
                {t('Select evidence to continue')}
            </span>
        );
    }

    return (
        <span className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-3.5" />
            {count} {t('achievement(s) attached as evidence')}
        </span>
    );
}
