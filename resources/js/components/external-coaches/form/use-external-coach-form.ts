import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import ExternalCoachController from '@/actions/App/Http/Controllers/ExternalCoachController';
import { useTranslation } from '@/hooks/use-translation';
import type {
    EditableExternalCoach,
    ExternalCoachFormData,
    NewDocument,
} from './types';

/** Connects the save button of the FormActionBar to the form. */
export const EXTERNAL_COACH_FORM_ID = 'external-coach-form';

/** The server takes 20 MB for the whole form, and the photo can need 2 MB of it. */
const MAX_DOCUMENTS_BYTES = 17 * 1024 * 1024;

function areDocumentsTooLarge(documents: NewDocument[]): boolean {
    const bytes = documents.reduce(
        (total, { file }) => total + (file?.size ?? 0),
        0,
    );

    return bytes > MAX_DOCUMENTS_BYTES;
}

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
    const { t } = useTranslation();
    const form = useForm<ExternalCoachFormData>(formValues(coach));

    function submit(event: FormEvent): void {
        event.preventDefault();

        if (areDocumentsTooLarge(form.data.documents)) {
            form.setError(
                'documents',
                t(
                    'The new documents are larger than 17 MB together. Choose smaller files, or save some of them first.',
                ),
            );

            return;
        }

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
