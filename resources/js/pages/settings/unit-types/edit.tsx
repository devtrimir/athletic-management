import { Head, setLayoutProps } from '@inertiajs/react';
import UnitTypeController from '@/actions/App/Http/Controllers/Settings/UnitTypeController';
import Heading from '@/components/heading';
import { UnitTypeForm } from '@/components/settings/unit-types/unit-type-form';
import type { UnitType } from '@/components/settings/unit-types/unit-type-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Edit({ unitType }: { unitType: UnitType }) {
    const { t } = useTranslation();
    const title = t('Edit :name').replace(':name', unitType.name);

    setLayoutProps({
        breadcrumbs: [
            { title: 'Unit Types', href: UnitTypeController.index.url() },
            {
                title: unitType.name,
                href: UnitTypeController.edit.url(unitType.id),
            },
        ],
    });

    return (
        <>
            <Head title={t('Edit unit type')} />
            <h1 className="sr-only">{t('Edit unit type')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={title}
                    description={t('Update unit type reference details')}
                />
                <UnitTypeForm unitType={unitType} />
            </FormPage>
        </>
    );
}
