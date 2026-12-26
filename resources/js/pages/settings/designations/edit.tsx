import { Head, setLayoutProps } from '@inertiajs/react';
import DesignationController from '@/actions/App/Http/Controllers/Settings/DesignationController';
import Heading from '@/components/heading';
import { DesignationForm } from '@/components/settings/designations/designation-form';
import type {
    Designation,
    MappedRank,
} from '@/components/settings/designations/designation-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Edit({
    designation,
    ranks,
}: {
    designation: Designation;
    ranks: MappedRank[];
}) {
    const { t } = useTranslation();
    const title = t('Edit :name').replace(':name', designation.name);

    setLayoutProps({
        breadcrumbs: [
            { title: 'Designations', href: DesignationController.index.url() },
            {
                title: designation.name,
                href: DesignationController.edit.url(designation.id),
            },
        ],
    });

    return (
        <>
            <Head title={t('Edit designation')} />
            <h1 className="sr-only">{t('Edit designation')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={title}
                    description={t('Update designation reference details')}
                />
                <DesignationForm designation={designation} ranks={ranks} />
            </FormPage>
        </>
    );
}
