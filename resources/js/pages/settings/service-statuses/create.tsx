import { Head } from '@inertiajs/react';
import ServiceStatusController from '@/actions/App/Http/Controllers/Settings/ServiceStatusController';
import Heading from '@/components/heading';
import { ServiceStatusForm } from '@/components/settings/service-statuses/service-status-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Create() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('New status')} />
            <h1 className="sr-only">{t('New status')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New status')}
                    description={t(
                        'Add a status for athletes, coaches or team prabharis',
                    )}
                />
                <ServiceStatusForm />
            </FormPage>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        {
            title: 'Statuses',
            href: ServiceStatusController.index.url(),
        },
        {
            title: 'New status',
        },
    ],
};
