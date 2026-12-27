import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import ExternalCoachController from '@/actions/App/Http/Controllers/ExternalCoachController';
import type { EditableExternalCoach, ExternalCoachFormData } from './types';

/** Connects the save button of the FormActionBar to the form. */
export const EXTERNAL_COACH_FORM_ID = 'external-coach-form';

function formValues(coach?: EditableExternalCoach): ExternalCoachFormData {
    return {
        name: coach?.name ?? '',
        email: coach?.email ?? '',
        phone: coach?.phone ?? '',
        gender: coach?.gender ?? '',
        date_of_birth: coach?.date_of_birth ?? '',
        address: coach?.address ?? '',
        district_id: String(coach?.district_id ?? ''),
        emergency_contact: coach?.emergency_contact ?? '',
        certification_details: coach?.certification_details ?? '',
        password: '',
        experience_years: String(coach?.experience_years ?? ''),
        status: coach?.status ?? 'active',
        status_reason: '',
        city: coach?.city ?? '',
        remarks: coach?.remarks ?? '',
        photo: null,
        remove_photo: false,
        sport_ids: coach?.sport_ids ?? [],
        training_venue_ids: coach?.training_venue_ids ?? [],
        documents: [],
    };
}

/** Values and saving of the external coach form. Without a coach it adds a new one. */
export function useExternalCoachForm(coach?: EditableExternalCoach) {
    const form = useForm<ExternalCoachFormData>(formValues(coach));

    function submit(event: FormEvent): void {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            documents: data.documents.map(({ type, file }) => ({ type, file })),
        }));

        if (coach) {
            form.put(ExternalCoachController.update.url(coach.id));

            return;
        }

        form.post(ExternalCoachController.store.url());
    }

    return { ...form, submit };
}

export type ExternalCoachFormState = ReturnType<typeof useExternalCoachForm>;
