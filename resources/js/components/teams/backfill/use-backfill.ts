import { router, useForm, useHttp } from '@inertiajs/react';
import { useState } from 'react';
import {
    backfill,
    previewBackfill,
} from '@/actions/App/Http/Controllers/TeamMemberController';
import type { RosterTeam } from '@/components/teams/show/types';
import { useMemberSelection } from '@/components/teams/use-member-selection';
import type { BackfillData, BackfillPreview } from './types';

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
        setPreview(null);
    }

    const { selected, add, remove } = useMemberSelection((memberIds) =>
        setField('member_ids', memberIds),
    );

    function runPreview(event: React.FormEvent) {
        event.preventDefault();
        previewRequest.transform(() => form.data);
        void previewRequest.post(previewBackfill.url(team), {
            onSuccess: (response) => setPreview(response),
            onError: () => setPreview(null),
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
