import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { store } from '@/actions/App/Http/Controllers/CoachCertificationController';
import type { CoachCertification } from './types';

/** Values of the add or edit form. Without a certification the form starts empty. */
export function useCertificationForm({
    coachId,
    certification,
    onSaved,
}: {
    coachId: number;
    certification: CoachCertification | null;
    onSaved: () => void;
}) {
    const form = useForm({
        id: certification ? String(certification.id) : '',
        name: certification?.name ?? '',
        certificate_type: certification?.certificate_type ?? '',
        issuer: certification?.issuer ?? '',
        // The date picker needs the date without a time.
        issued_at: certification?.issued_at?.split(/[T ]/)[0] ?? '',
        attachment: null as File | null,
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            id: data.id || null,
            certificate_type: data.certificate_type || null,
            issuer: data.issuer || null,
            issued_at: data.issued_at || null,
        }));

        // One address saves both: with an id it updates that certification.
        form.post(store.url(coachId), {
            preserveScroll: true,
            onSuccess: onSaved,
        });
    }

    return { form, submit };
}

export type CertificationForm = ReturnType<typeof useCertificationForm>['form'];
