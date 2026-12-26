import { Head, setLayoutProps } from '@inertiajs/react';
import UnitController from '@/actions/App/Http/Controllers/Settings/UnitController';
import Heading from '@/components/heading';
import { UnitForm } from '@/components/settings/units/unit-form';
import type {
    Unit,
    UnitFormOptions,
} from '@/components/settings/units/unit-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Edit({
    unit,
    ...options
}: UnitFormOptions & { unit: Unit }) {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [
            {
                title: 'Units',
                href: UnitController.index.url(),
            },
            {
                title: unit.name,
                href: UnitController.edit.url(unit.id),
            },
        ],
    });

    return (
        <>
            <Head title={`${t('Edit')} ${unit.name}`} />
            <h1 className="sr-only">
                {t('Edit')} {unit.name}
            </h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={`${t('Edit')} ${unit.name}`}
                    description={t('Update unit details')}
                />
                <UnitForm unit={unit} {...options} />
            </FormPage>
        </>
    );
}
