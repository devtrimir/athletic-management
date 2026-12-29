import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import {
    initialFormData,
    modeFieldsPayload,
    promotionFormErrors,
    withoutOtherMode,
} from '@/components/shared/promotions/promotion-form';
import type { PromotionMode } from '@/components/shared/promotions/types';
import { useSavePromotion } from '@/components/shared/promotions/use-save-promotion';
import { useTranslation } from '@/hooks/use-translation';
import { evidenceIds, savedEvidenceKeys } from './evidence-options';
import type { CoachPromotion, PromotionPerson } from './types';

/** Values, chosen evidence and saving of the promotion and cash reward form. */
export function usePromotionForm({
    person,
    promotion,
    mode,
    needsEvidence,
    onSaved,
}: {
    person: PromotionPerson;
    /** The record to edit, or null to add one. */
    promotion: CoachPromotion | null;
    mode: PromotionMode;
    needsEvidence: boolean;
    onSaved: () => void;
}) {
    const { t } = useTranslation();
    const isReward = mode === 'reward';
    const currentRank = person.rank ?? '';
    const [selectedKeys, setSelectedKeys] = useState(() =>
        savedEvidenceKeys(promotion),
    );
    const form = useForm(
        initialFormData(promotion, {
            from_rank: promotion?.from_rank ?? currentRank,
            to_rank: promotion?.to_rank ?? '',
        }),
    );
    const fromRank = form.data.from_rank || currentRank;
    const { isSubmitting, save, otherErrors, document } = useSavePromotion({
        form,
        mode,
        url: promotion ? person.urls.update(promotion.id) : person.urls.store,
        isEditing: promotion !== null,
        onSaved,
    });

    function toggleEvidence(key: string): void {
        setSelectedKeys((current) =>
            current.includes(key)
                ? current.filter((selectedKey) => selectedKey !== key)
                : [...current, key],
        );
    }

    function submit(event: FormEvent): void {
        event.preventDefault();

        const errors = promotionFormErrors(form.data, mode, t);

        form.clearErrors();
        form.setError(errors);

        const isEvidenceMissing = needsEvidence && selectedKeys.length === 0;

        if (Object.keys(errors).length > 0 || isEvidenceMissing) {
            return;
        }

        const payload = {
            ...modeFieldsPayload(form.data, mode),
            from_rank: isReward ? null : fromRank,
            to_rank: isReward ? null : form.data.to_rank || null,
            ...(needsEvidence && { evidences: selectedKeys.map(evidenceIds) }),
            document: document.file,
        };

        save(
            promotion?.record_type === 'promotion_reward'
                ? withoutOtherMode(payload, mode)
                : payload,
        );
    }

    return {
        form,
        fromRank,
        selectedKeys,
        toggleEvidence,
        clearEvidence: () => setSelectedKeys([]),
        document,
        otherErrors,
        isSubmitting,
        submit,
    };
}
