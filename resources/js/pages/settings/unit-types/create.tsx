import { Head } from '@inertiajs/react';
import UnitTypeController from '@/actions/App/Http/Controllers/Settings/UnitTypeController';
import Heading from '@/components/heading';
import { UnitTypeForm } from '@/components/settings/unit-types/unit-type-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Create() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('New unit type')} />
            <h1 className="sr-only">{t('New unit type')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New unit type')}
                    description={t('Add a new reference unit type')}
                />
                <UnitTypeForm />
            </FormPage>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        {
            title: 'Unit Types',
            href: UnitTypeController.index.url(),
        },
        {
            title: 'New unit type',
        },
    ],
};
