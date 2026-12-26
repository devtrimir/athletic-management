import { Head, setLayoutProps } from '@inertiajs/react';
import ExternalCoachController from '@/actions/App/Http/Controllers/ExternalCoachController';
import { ExternalCoachForm } from '@/components/external-coaches/form/external-coach-form';
import type { ExternalCoachFormOptions } from '@/components/external-coaches/form/types';
import {
    EXTERNAL_COACH_FORM_ID,
    useExternalCoachForm,
} from '@/components/external-coaches/form/use-external-coach-form';
import Heading from '@/components/heading';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachesCreate(
    options: ExternalCoachFormOptions,
) {
    const { t } = useTranslation();
    const form = useExternalCoachForm();

    setLayoutProps({
        breadcrumbs: [
            {
                title: t('External coaches'),
                href: ExternalCoachController.index.url(),
            },
            { title: t('Create external coach') },
        ],
    });

    return (
        <>
            <Head title={t('Create external coach')} />
            <h1 className="sr-only">{t('Create external coach')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Create external coach')}
                    description={t(
                        'Create a separate login profile for an approved external training coach.',
                    )}
                />
                <ExternalCoachForm form={form} options={options} />
                <FormActionBar
                    formId={EXTERNAL_COACH_FORM_ID}
                    title={form.data.name || t('Create external coach')}
                    note={t(
                        'Training can be assigned to the coach after saving.',
                    )}
                    submitLabel={t('Save coach')}
                    isSaving={form.processing}
                    cancelUrl={ExternalCoachController.index.url()}
                />
            </FormPage>
        </>
    );
}
