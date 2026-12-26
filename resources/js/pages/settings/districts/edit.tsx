import { Head, setLayoutProps } from '@inertiajs/react';
import DistrictController from '@/actions/App/Http/Controllers/Settings/DistrictController';
import Heading from '@/components/heading';
import { DistrictForm } from '@/components/settings/districts/district-form';
import type { District } from '@/components/settings/districts/district-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Edit({ district }: { district: District }) {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [
            {
                title: 'Districts',
                href: DistrictController.index.url(),
            },
            {
                title: district.name,
                href: DistrictController.edit.url(district.id),
            },
        ],
    });

    return (
        <>
            <Head title={`${t('Edit')} ${district.name}`} />
            <h1 className="sr-only">
                {t('Edit')} {district.name}
            </h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={`${t('Edit')} ${district.name}`}
                    description={t('Update district details')}
                />
                <DistrictForm district={district} />
            </FormPage>
        </>
    );
}
