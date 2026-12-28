import { router, useForm, useHttp } from '@inertiajs/react';
import { useState } from 'react';
import {
    backfill,
    previewBackfill,
} from '@/actions/App/Http/Controllers/TeamMemberController';
import type { RosterTeam } from '@/components/teams/show/types';
import { useMemberSelection } from '@/components/teams/use-member-selection';
import { useTranslation } from '@/hooks/use-translation';
import { toast } from '@/lib/toast';
import type { BackfillData, BackfillPreview } from './types';

/** Choosing or pasting is enough, so these messages come and go together. */
const ATHLETE_ERRORS = ['member_ids', 'member_ids.0', 'paste'] as const;

/** Form values, chosen athletes and preview of the backfill dialog. */
export function useBackfill({
    team,
    selectedSessionId,
    onSaved,
}: {
    team: RosterTeam;
    selectedSessionId: number | null;
    onSaved: () => void;
}) {
    const { t } = useTranslation();
    const [preview, setPreview] = useState<BackfillPreview | null>(null);
    const initialData: BackfillData = {
        member_ids: [],
        session_id: selectedSessionId ? String(selectedSessionId) : '',
        role: 'PLAYER',
        joined_on: '',
        left_on: '',
        reason: '',
        paste: '',
    };
    const form = useForm(initialData);
    const previewRequest = useHttp<BackfillData, BackfillPreview>(initialData);

    /** Any change makes the preview out of date, so it has to be run again. */
    function setField<Field extends keyof BackfillData>(
        field: Field,
        value: BackfillData[Field],
    ) {
        form.setData((data) => ({ ...data, [field]: value }));

        if (field === 'member_ids' || field === 'paste') {
            form.clearErrors(...ATHLETE_ERRORS);
        } else {
            form.clearErrors(field);
        }

        previewRequest.cancel();
        setPreview(null);
    }

    const { selected, add, remove } = useMemberSelection((memberIds) =>
        setField('member_ids', memberIds),
    );

    function showPreviewFailure() {
        setPreview(null);
        toast.error(t('The preview could not be loaded.'));
    }

    function runPreview(event: React.FormEvent) {
        event.preventDefault();
        form.clearErrors();
        previewRequest.transform(() => form.data);
        previewRequest
            .post(previewBackfill.url(team), {
                onSuccess: (response) => setPreview(response),
                onError: (errors) => {
                    setPreview(null);
                    // Shown under the fields, like the errors from Apply.
                    form.setError(errors);
                },
                onHttpException: showPreviewFailure,
                onNetworkError: showPreviewFailure,
            })
            .catch(() => {
                // Already handled above, or cancelled by a change in the form.
            });
    }

    function apply() {
        form.post(backfill.url(team), {
            preserveScroll: true,
            onSuccess: () => {
                router.reload({
                    only: [
                        'members',
                        'removedMembers',
                        'memberMovements',
                        'counts',
                    ],
                });
                onSaved();
            },
        });
    }

    return {
        data: form.data,
        errors: form.errors as Record<string, string | undefined>,
        setField,
        selected,
        add,
        remove,
        preview,
        runPreview,
        previewing: previewRequest.processing,
        apply,
        applying: form.processing,
    };
}

export type Backfill = ReturnType<typeof useBackfill>;
