import { Head, setLayoutProps } from '@inertiajs/react';
import ExternalCoachController from '@/actions/App/Http/Controllers/ExternalCoachController';
import { ExternalCoachForm } from '@/components/external-coaches/form/external-coach-form';
import type {
    EditableExternalCoach,
    ExternalCoachFormOptions,
} from '@/components/external-coaches/form/types';
import {
    EXTERNAL_COACH_FORM_ID,
    useExternalCoachForm,
} from '@/components/external-coaches/form/use-external-coach-form';
import Heading from '@/components/heading';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachesEdit({
    externalCoach: coach,
    ...options
}: ExternalCoachFormOptions & { externalCoach: EditableExternalCoach }) {
    const { t } = useTranslation();
    const form = useExternalCoachForm(coach);

    setLayoutProps({
        breadcrumbs: [
            {
                title: t('External coaches'),
                href: ExternalCoachController.index.url(),
            },
            {
                title: coach.name,
                href: ExternalCoachController.show.url(coach.id),
            },
            { title: t('Edit external coach') },
        ],
    });

    return (
        <>
            <Head title={t('Edit external coach')} />
            <h1 className="sr-only">{t('Edit external coach')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Edit external coach')}
                    description={t(
                        'Update login, contact, experience, and availability details.',
                    )}
                />
                <ExternalCoachForm
                    form={form}
                    options={options}
                    coach={coach}
                />
                <FormActionBar
                    formId={EXTERNAL_COACH_FORM_ID}
                    title={form.data.name || coach.name}
                    note={t(
                        'Saves the profile, sports, venues and new documents together.',
                    )}
                    submitLabel={t('Save coach')}
                    isSaving={form.processing}
                    cancelUrl={ExternalCoachController.show.url(coach.id)}
                />
            </FormPage>
        </>
    );
}
