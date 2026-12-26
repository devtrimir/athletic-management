import { DocumentField } from '@/components/shared/promotions/document-field';
import {
    PromotionDialogFooter,
    PromotionDialogHeader,
} from '@/components/shared/promotions/promotion-dialog-parts';
import { RankFields } from '@/components/shared/promotions/rank-fields';
import { ranksAboveCurrent } from '@/components/shared/promotions/ranks-above-current';
import { RewardFields } from '@/components/shared/promotions/reward-fields';
import type {
    OrderedRankOption,
    PromotionMode,
} from '@/components/shared/promotions/types';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { resolveRankLabel } from '@/lib/ranks';
import { EvidencePicker } from './evidence-picker';
import { InlineRankDialog } from './inline-rank-dialog';
import type {
    CoachedSessionOption,
    CoachPromotion,
    PromotionCoach,
} from './types';
import { useCoachPromotionForm } from './use-coach-promotion-form';

const FORM_ID = 'coach-promotion-dialog-form';
const DESCRIPTION_ID = 'coach-promotion-dialog-description';

type PromotionFormProps = {
    coach: PromotionCoach;
    ranks: OrderedRankOption[];
    evidenceSessions: CoachedSessionOption[];
    /** The record to edit, or null to add one. */
    promotion: CoachPromotion | null;
    mode: PromotionMode;
    onClose: () => void;
};

function PromotionFormBody({
    coach,
    ranks,
    evidenceSessions,
    promotion,
    mode,
    onClose,
}: PromotionFormProps) {
    const { t } = useTranslation();
    const isReward = mode === 'reward';
    const {
        form,
        fromRank,
        selectedKeys,
        toggleEvidence,
        clearEvidence,
        document,
        otherErrors,
        isSubmitting,
        submit,
    } = useCoachPromotionForm({ coach, promotion, mode, onSaved: onClose });
    const rankItems = ranksAboveCurrent(
        ranks.map((rank) => ({ value: rank.code, label: rank.name })),
        ranks,
        fromRank,
        form.data.to_rank,
    );

    return (
        <>
            <PromotionDialogHeader
                isReward={isReward}
                isEditing={promotion !== null}
                personName={coach.full_name}
                promotionDescription={t(
                    'Promote coach to a higher rank based on verified tournament achievements.',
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
                        title={t('Promotion details')}
                        form={form}
                        fromRankName={
                            resolveRankLabel(fromRank, ranks, '') || '—'
                        }
                        toRankName={resolveRankLabel(
                            form.data.to_rank,
                            ranks,
                            '',
                        )}
                        rankItems={rankItems}
                        newRankButton={
                            <InlineRankDialog
                                onCreated={(rank) =>
                                    form.setData('to_rank', rank.code)
                                }
                            />
                        }
                    />
                )}
                <EvidencePicker
                    sessions={evidenceSessions}
                    // The server counts the events of a record with a cash amount as used for a reward.
                    mode={promotion?.cash_reward_amount ? 'reward' : mode}
                    promotionId={promotion?.id}
                    selectedKeys={selectedKeys}
                    onToggle={toggleEvidence}
                    onClear={clearEvidence}
                />
                <DocumentField
                    document={document}
                    savedName={promotion?.document?.original_name}
                />
            </form>
            <PromotionDialogFooter
                isReward={isReward}
                isEditing={promotion !== null}
                selectedCount={selectedKeys.length}
                errors={otherErrors}
                isSubmitting={isSubmitting}
                formId={FORM_ID}
                onCancel={onClose}
            />
        </>
    );
}

export function CoachPromotionDialog({
    open,
    ...formProps
}: PromotionFormProps & { open: boolean }) {
    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => !isOpen && formProps.onClose()}
        >
            <DialogContent
                className="flex max-h-[92vh] flex-col gap-0 overflow-hidden p-0 shadow-2xl sm:max-w-4xl"
                aria-describedby={DESCRIPTION_ID}
            >
                {/* Exists only while the dialog is open, so each opening starts fresh. */}
                <PromotionFormBody {...formProps} />
            </DialogContent>
        </Dialog>
    );
}
