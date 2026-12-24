import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import {
    evidenceKey,
    evidenceRefsByKey,
    evidenceSessionId,
    usedEventKeys,
} from './evidence';
import {
    buildEvidenceOptions,
    groupByTournament,
    searchTournamentGroups,
    sessionOptions,
} from './evidence-options';
import {
    initialPromotionForm,
    promotionFormErrors,
    promotionPayload,
} from './promotion-form';
import { addRank, targetRankItems } from './rank-options';
import type {
    OrderedRankOption,
    PromotionMode,
    PromotionRecord,
    PromotionsContext,
} from './types';

export type PromotionForm = ReturnType<typeof usePromotionForm>;

/** State, evidence choices and saving for the promotion and cash reward dialog. */
export function usePromotionForm(
    {
        memberId,
        memberRank,
        ranks,
        promotions,
        sources,
        onSaved,
    }: PromotionsContext,
    mode: PromotionMode,
    promotion?: PromotionRecord,
) {
    const { t } = useTranslation();
    const savedEvidences = promotion?.evidences ?? [];
    const savedRefsByKey = evidenceRefsByKey(savedEvidences);
    const savedKeys = Array.from(savedRefsByKey.keys());
    const savedSessionId = evidenceSessionId(savedEvidences, sources) || 'all';

    const [open, setOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [availableRanks, setAvailableRanks] = useState(ranks);
    const [documentFile, setDocumentFile] = useState<File | null>(null);
    const [documentError, setDocumentError] = useState<string | null>(null);
    const [selected, setSelected] = useState(savedKeys);
    const [sessionId, setSessionId] = useState(savedSessionId);
    const [search, setSearch] = useState('');
    const initialData = initialPromotionForm(
        promotion,
        memberRank,
        availableRanks,
        mode,
    );
    const form = useForm(initialData);

    const optionFilters = {
        mode,
        linkedEvidenceKeys: new Set(
            savedEvidences.map((evidence) =>
                evidenceKey(evidence.type, evidence.evidence_id),
            ),
        ),
        usedKeys: usedEventKeys(promotions, sources, mode, promotion?.id),
    };
    const options = buildEvidenceOptions(
        sources,
        { ...optionFilters, sessionId },
        t,
    );
    // The selection can include events outside the session being viewed.
    const allOptions = buildEvidenceOptions(
        sources,
        { ...optionFilters, sessionId: 'all' },
        t,
    );

    function changeOpen(nextOpen: boolean): void {
        setOpen(nextOpen);
        setIsSubmitting(false);

        if (nextOpen) {
            form.setData(initialData);
            form.clearErrors();
            setSearch('');
            setDocumentFile(null);
            setDocumentError(null);
            setSelected(savedKeys);
            setSessionId(savedSessionId);
        }
    }

    function selectCreatedRank(rank: OrderedRankOption): void {
        setAvailableRanks((current) => addRank(current, rank));
        form.setData('to_rank', rank.code);
    }

    /** Selects the given events, or removes them from the selection. */
    function setEventsSelected(keys: string[], isSelected: boolean): void {
        setSelected((current) =>
            isSelected
                ? Array.from(new Set([...current, ...keys]))
                : current.filter((key) => !keys.includes(key)),
        );
    }

    function submit(event: React.FormEvent): void {
        event.preventDefault();

        const errors = promotionFormErrors(form.data, mode, t);

        form.clearErrors();
        form.setError(errors);

        if (Object.keys(errors).length > 0 || selected.length === 0) {
            return;
        }

        setIsSubmitting(true);

        // A saved event that is no longer offered keeps its recorded evidence.
        const evidences = selected.flatMap(
            (key) =>
                allOptions.find((option) => option.key === key)?.evidences ??
                savedRefsByKey.get(key) ??
                [],
        );
        const payload = promotionPayload(
            form.data,
            mode,
            memberRank,
            evidences,
            documentFile,
        );
        const visitOptions = {
            onSuccess: () => {
                setIsSubmitting(false);
                setOpen(false);
                onSaved();
            },
            onError: (serverErrors: Record<string, string>) => {
                setIsSubmitting(false);

                if (serverErrors.document) {
                    setDocumentError(serverErrors.document);
                }
            },
        };
        const url = `/members/${memberId}/promotions`;

        if (promotion) {
            router.patch(`${url}/${promotion.id}`, payload, visitOptions);
        } else {
            router.post(url, payload, visitOptions);
        }
    }

    return {
        mode,
        isReward: mode === 'reward',
        promotion,
        ranks,
        form,
        open,
        changeOpen,
        close: () => setOpen(false),
        isSubmitting,
        submit,
        rankItems: targetRankItems(
            availableRanks,
            memberRank,
            form.data.from_rank,
            form.data.to_rank,
        ),
        selectCreatedRank,
        options,
        allOptions,
        tournamentGroups: searchTournamentGroups(
            groupByTournament(options),
            search,
        ),
        sessions: sessionOptions(sources, t),
        sessionId,
        setSessionId,
        search,
        setSearch,
        selected,
        setEventsSelected,
        clearSelected: () => setSelected([]),
        documentFile,
        setDocumentFile,
        documentError,
        setDocumentError,
    };
}
