import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import {
    useHomeDistrictChoice,
    useRankChoice,
} from '@/components/members/form/use-other-choice';
import type { Incharge } from '../show/types';
import type { InchargeFormOptions } from './types';

/** Connects the save button of the FormActionBar to the form. */
export const INCHARGE_FORM_ID = 'incharge-form';

/** Starting values: empty for a new in-charge, otherwise the saved details. */
function initialFormData(incharge?: Incharge) {
    return {
        full_name: incharge?.full_name ?? '',
        full_name_en: incharge?.full_name_en ?? '',
        father_name: incharge?.father_name ?? '',
        gender: incharge?.gender ?? '',
        date_of_birth: incharge?.date_of_birth ?? '',
        blood_group: incharge?.blood_group ?? '',
        mobile: incharge?.mobile ?? '',
        email: incharge?.email ?? '',
        address: incharge?.address ?? '',
        home_district_id: String(incharge?.home_district_id ?? ''),
        other_home_district: incharge?.other_home_district ?? '',
        pno: incharge?.pno ?? '',
        rank: incharge?.rank ?? '',
        initial_rank: incharge?.initial_rank ?? '',
        joining_date: incharge?.joining_date ?? '',
        promotion_date: incharge?.promotion_date ?? '',
        unit_id: String(incharge?.unit_id ?? ''),
        district_id: String(incharge?.district_id ?? ''),
        is_active: incharge?.is_active ?? true,
        remarks: incharge?.remarks ?? '',
    };
}

/** Values and saving of the in-charge form. Without an in-charge it adds a new one. */
export function useInchargeForm(
    options: InchargeFormOptions,
    incharge?: Incharge,
) {
    const initialData = initialFormData(incharge);
    const form = useForm(initialData);
    const rankChoice = useRankChoice(initialData.rank, options.ranks);
    const initialRankChoice = useRankChoice(
        initialData.initial_rank,
        options.ranks,
    );
    const homeDistrictChoice = useHomeDistrictChoice(
        initialData.home_district_id,
        initialData.other_home_district,
    );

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

    return {
        form,
        options,
        rankChoice,
        initialRankChoice,
        homeDistrictChoice,
        submit,
    };
}

export type InchargeFormState = ReturnType<typeof useInchargeForm>;
