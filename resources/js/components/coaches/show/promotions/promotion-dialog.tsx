import { DocumentField } from '@/components/shared/promotions/document-field';
import { InlineRankDialog } from '@/components/shared/promotions/inline-rank-dialog';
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
import { useRankList } from '@/components/shared/promotions/use-rank-list';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { resolveRankLabel } from '@/lib/ranks';
import { EvidencePicker } from './evidence-picker';
import type {
    CoachedSessionOption,
    CoachPromotion,
    PromotionPerson,
} from './types';
import { usePromotionForm } from './use-promotion-form';

const FORM_ID = 'promotion-dialog-form';
const DESCRIPTION_ID = 'promotion-dialog-description';

type PromotionFormProps = {
    person: PromotionPerson;
    ranks: OrderedRankOption[];
    /** Events to choose from; left out when the records need no evidence. */
    evidenceSessions?: CoachedSessionOption[];
    /** The record to edit, or null to add one. */
    promotion: CoachPromotion | null;
    mode: PromotionMode;
    onClose: () => void;
    onRankCreated: (rank: OrderedRankOption) => void;
};

function PromotionFormBody({
    person,
    ranks,
    evidenceSessions,
    promotion,
    mode,
    onClose,
    onRankCreated,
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
    } = usePromotionForm({
        person,
        promotion,
        mode,
        needsEvidence: evidenceSessions !== undefined,
        onSaved: onClose,
    });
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
                personName={person.full_name}
                promotionDescription={person.promotionDescription}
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
                                onCreated={(rank) => {
                                    onRankCreated(rank);
                                    form.setData('to_rank', rank.code);
                                }}
                            />
                        }
                    />
                )}
                {evidenceSessions && (
                    <EvidencePicker
                        sessions={evidenceSessions}
                        mode={mode}
                        // The server counts the events of a record with a cash amount as used for a reward.
                        usageMode={
                            promotion?.cash_reward_amount ? 'reward' : mode
                        }
                        promotionId={promotion?.id}
                        selectedKeys={selectedKeys}
                        onToggle={toggleEvidence}
                        onClear={clearEvidence}
                    />
                )}
                <DocumentField
                    document={document}
                    savedName={promotion?.document?.original_name}
                />
            </form>
            <PromotionDialogFooter
                isReward={isReward}
                isEditing={promotion !== null}
                selectedCount={evidenceSessions && selectedKeys.length}
                errors={otherErrors}
                isSubmitting={isSubmitting}
                formId={FORM_ID}
                onCancel={onClose}
            />
        </>
    );
}

export function PromotionDialog({
    open,
    ranks: serverRanks,
    ...formProps
}: Omit<PromotionFormProps, 'onRankCreated'> & { open: boolean }) {
    // Lives outside the form, so a created rank is still listed at the next opening.
    const { ranks, addCreatedRank } = useRankList(serverRanks);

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
                <PromotionFormBody
                    {...formProps}
                    ranks={ranks}
                    onRankCreated={addCreatedRank}
                />
            </DialogContent>
        </Dialog>
    );
}
