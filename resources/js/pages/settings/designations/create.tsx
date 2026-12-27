import { Head } from '@inertiajs/react';
import DesignationController from '@/actions/App/Http/Controllers/Settings/DesignationController';
import Heading from '@/components/heading';
import { DesignationForm } from '@/components/settings/designations/designation-form';
import type { MappedRank } from '@/components/settings/designations/designation-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Create({ ranks }: { ranks: MappedRank[] }) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('New designation')} />
            <h1 className="sr-only">{t('New designation')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New designation')}
                    description={t('Add a new designation reference record')}
                />
                <DesignationForm ranks={ranks} />
            </FormPage>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        { title: 'Designations', href: DesignationController.index.url() },
        { title: 'New designation' },
    ],
};
