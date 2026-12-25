import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import { useRankChoice } from '@/components/members/form/use-other-choice';
import type { RankOption } from '@/lib/ranks';
import type { EditableIncharge } from './types';

/** Connects the save button of the FormActionBar to the form. */
export const INCHARGE_FORM_ID = 'incharge-form';

/** Values and saving of the in-charge form. Without an in-charge it adds a new one. */
export function useInchargeForm(
    ranks: RankOption[],
    incharge?: EditableIncharge,
) {
    const form = useForm({
        full_name: incharge?.full_name ?? '',
        pno: incharge?.pno ?? '',
        rank: incharge?.rank ?? '',
        mobile: incharge?.mobile ?? '',
        email: incharge?.email ?? '',
        is_active: incharge?.is_active ?? true,
        remarks: incharge?.remarks ?? '',
    });
    const rankChoice = useRankChoice(incharge?.rank ?? '', ranks);

    function submit(event: FormEvent): void {
        event.preventDefault();

        if (incharge) {
            form.patch(InchargeController.update.url(incharge.id), {
                preserveScroll: true,
            });

            return;
        }

        form.post(InchargeController.store.url(), { preserveScroll: true });
    }

    return { form, ranks, rankChoice, submit };
}

export type InchargeFormState = ReturnType<typeof useInchargeForm>;
