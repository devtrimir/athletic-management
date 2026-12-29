import { Head, setLayoutProps } from '@inertiajs/react';
import ServiceStatusController from '@/actions/App/Http/Controllers/Settings/ServiceStatusController';
import Heading from '@/components/heading';
import { ServiceStatusForm } from '@/components/settings/service-statuses/service-status-form';
import type { ServiceStatus } from '@/components/settings/service-statuses/service-status-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Edit({ status }: { status: ServiceStatus }) {
    const { t } = useTranslation();
    const title = t('Edit :name').replace(':name', status.name);

    setLayoutProps({
        breadcrumbs: [
            { title: 'Statuses', href: ServiceStatusController.index.url() },
            {
                title: status.name,
                href: ServiceStatusController.edit.url(status.id),
            },
        ],
    });

    return (
        <>
            <Head title={t('Edit status')} />
            <h1 className="sr-only">{t('Edit status')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={title}
                    description={t(
                        'Change the name of the status and where it is used',
                    )}
                />
                <ServiceStatusForm status={status} />
            </FormPage>
        </>
    );
}
