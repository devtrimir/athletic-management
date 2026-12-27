import { Pencil, Plus } from 'lucide-react';
import { DocumentField } from '@/components/shared/promotions/document-field';
import { InlineRankDialog } from '@/components/shared/promotions/inline-rank-dialog';
import {
    PromotionDialogFooter,
    PromotionDialogHeader,
} from '@/components/shared/promotions/promotion-dialog-parts';
import { RankFields } from '@/components/shared/promotions/rank-fields';
import { RewardFields } from '@/components/shared/promotions/reward-fields';
import type { PromotionMode } from '@/components/shared/promotions/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { resolveRankLabel } from '@/lib/ranks';
import { EvidencePicker } from './evidence-picker';
import type { PromotionRecord, PromotionsContext } from './types';
import { usePromotionForm } from './use-promotion-form';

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
    const { isReward, open, changeOpen, submit, form, document } =
        promotionForm;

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
                    promotionDescription={t(
                        'Promote member to a higher rank based on verified tournament achievements.',
                    )}
                    descriptionId={DESCRIPTION_ID}
                />
                <form
                    id={FORM_ID}
                    onSubmit={submit}
                    className="flex-1 space-y-5 overflow-y-auto p-6"
                >
                    {isReward ? (
                        <RewardFields form={form} />
                    ) : (
                        <RankFields
                            title={t('Rank & Order Details')}
                            form={form}
                            fromRankName={resolveRankLabel(
                                form.data.from_rank,
                                context.ranks,
                                '',
                            )}
                            toRankName={resolveRankLabel(
                                form.data.to_rank,
                                context.ranks,
                                '',
                            )}
                            rankItems={promotionForm.rankItems}
                            newRankButton={
                                <InlineRankDialog
                                    onCreated={promotionForm.selectCreatedRank}
                                />
                            }
                        />
                    )}
                    <EvidencePicker promotionForm={promotionForm} />
                    <DocumentField
                        document={document}
                        savedName={promotion?.document?.original_name}
                    />
                </form>
                <PromotionDialogFooter
                    isReward={isReward}
                    isEditing={Boolean(promotion)}
                    selectedCount={promotionForm.selected.length}
                    errors={promotionForm.otherErrors}
                    isSubmitting={promotionForm.isSubmitting}
                    formId={FORM_ID}
                    onCancel={promotionForm.close}
                />
            </DialogContent>
        </Dialog>
    );
}
