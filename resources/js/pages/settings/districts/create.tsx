import { Head } from '@inertiajs/react';
import DistrictController from '@/actions/App/Http/Controllers/Settings/DistrictController';
import Heading from '@/components/heading';
import { DistrictForm } from '@/components/settings/districts/district-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Create() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('New district')} />
            <h1 className="sr-only">{t('New district')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New district')}
                    description={t('Add a new reference district')}
                />
                <DistrictForm />
            </FormPage>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        {
            title: 'Districts',
            href: DistrictController.index.url(),
        },
        {
            title: 'New district',
        },
    ],
};
