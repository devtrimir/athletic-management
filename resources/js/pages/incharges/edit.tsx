import { Head, setLayoutProps } from '@inertiajs/react';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import Heading from '@/components/heading';
import { InchargeForm } from '@/components/incharges/form/incharge-form';
import type { InchargeEditProps } from '@/components/incharges/form/types';
import {
    INCHARGE_FORM_ID,
    useInchargeForm,
} from '@/components/incharges/form/use-incharge-form';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function InchargesEdit({
    incharge,
    ...options
}: InchargeEditProps) {
    const { t } = useTranslation();
    const inchargeForm = useInchargeForm(options, incharge);
    const { data, processing } = inchargeForm.form;
    const profileUrl = InchargeController.show.url(incharge.id);

    setLayoutProps({
        breadcrumbs: [
            { title: t('Team Prabhari'), href: InchargeController.index.url() },
            { title: incharge.full_name, href: profileUrl },
            { title: t('Edit team prabhari') },
        ],
    });

    return (
        <>
            <Head title={t('Edit team prabhari')} />
            <h1 className="sr-only">{t('Edit team prabhari')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Edit team prabhari')}
                    description={t('Update this team prabhari profile.')}
                />
                <InchargeForm inchargeForm={inchargeForm} />
                <FormActionBar
                    formId={INCHARGE_FORM_ID}
                    title={data.full_name || incharge.full_name}
                    note={t(
                        'Changes also appear on the teams of this prabhari.',
                    )}
                    submitLabel={t('Save')}
                    isSaving={processing}
                    cancelUrl={profileUrl}
                />
            </FormPage>
        </>
    );
}
