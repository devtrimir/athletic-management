import { Head } from '@inertiajs/react';
import UnitController from '@/actions/App/Http/Controllers/Settings/UnitController';
import Heading from '@/components/heading';
import { UnitForm } from '@/components/settings/units/unit-form';
import type { UnitFormOptions } from '@/components/settings/units/unit-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Create(options: UnitFormOptions) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('New unit')} />
            <h1 className="sr-only">{t('New unit')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New unit')}
                    description={t('Add a new police unit')}
                />
                <UnitForm {...options} />
            </FormPage>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        {
            title: 'Units',
            href: UnitController.index.url(),
        },
        {
            title: 'New unit',
        },
    ],
};
