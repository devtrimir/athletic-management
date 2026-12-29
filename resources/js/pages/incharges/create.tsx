import { Head, setLayoutProps } from '@inertiajs/react';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import Heading from '@/components/heading';
import { InchargeForm } from '@/components/incharges/form/incharge-form';
import type { InchargeCreateProps } from '@/components/incharges/form/types';
import {
    INCHARGE_FORM_ID,
    useInchargeForm,
} from '@/components/incharges/form/use-incharge-form';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function InchargesCreate(options: InchargeCreateProps) {
    const { t } = useTranslation();
    const inchargeForm = useInchargeForm(options);
    const { data, processing } = inchargeForm.form;

    setLayoutProps({
        breadcrumbs: [
            { title: t('Team Prabhari'), href: InchargeController.index.url() },
            { title: t('Add team prabhari') },
        ],
    });

    return (
        <>
            <Head title={t('Add team prabhari')} />
            <h1 className="sr-only">{t('Add team prabhari')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Add team prabhari')}
                    description={t(
                        'Personal and service details of the team prabhari.',
                    )}
                />
                <InchargeForm inchargeForm={inchargeForm} />
                <FormActionBar
                    formId={INCHARGE_FORM_ID}
                    title={data.full_name || t('Add team prabhari')}
                    note={t(
                        'Achievements can be added from the profile after saving.',
                    )}
                    submitLabel={t('Save')}
                    isSaving={processing}
                    cancelUrl={InchargeController.index.url()}
                />
            </FormPage>
        </>
    );
}
