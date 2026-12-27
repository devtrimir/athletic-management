import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    promotionFormErrors,
    withoutOtherMode,
} from '@/components/shared/promotions/promotion-form';
import type {
    OrderedRankOption,
    PromotionMode,
} from '@/components/shared/promotions/types';
import { useRankList } from '@/components/shared/promotions/use-rank-list';
import { useSavePromotion } from '@/components/shared/promotions/use-save-promotion';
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
import { initialPromotionForm, promotionPayload } from './promotion-form';
import { targetRankItems } from './rank-options';
import type { PromotionRecord, PromotionsContext } from './types';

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
    const { ranks: availableRanks, addCreatedRank } = useRankList(ranks);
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
    const url = `/members/${memberId}/promotions`;
    const { isSubmitting, save, resetSave, otherErrors, document } =
        useSavePromotion({
            form,
            mode,
            url: promotion ? `${url}/${promotion.id}` : url,
            isEditing: Boolean(promotion),
            onSaved: () => {
                setOpen(false);
                onSaved();
            },
        });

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

        if (nextOpen) {
            form.setData(initialData);
            form.clearErrors();
            setSearch('');
            resetSave();
            setSelected(savedKeys);
            setSessionId(savedSessionId);
        }
    }

    function selectCreatedRank(rank: OrderedRankOption): void {
        addCreatedRank(rank);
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
            document.file,
        );

        save(
            promotion?.record_type === 'promotion_reward'
                ? // With "cash_reward_only" the server would clear the promotion.
                  {
                      ...withoutOtherMode(payload, mode),
                      cash_reward_only: false,
                  }
                : payload,
        );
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
        otherErrors,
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
        document,
    };
}
