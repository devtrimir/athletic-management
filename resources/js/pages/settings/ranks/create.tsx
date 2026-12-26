import { Head } from '@inertiajs/react';
import RankController from '@/actions/App/Http/Controllers/Settings/RankController';
import Heading from '@/components/heading';
import { RankForm } from '@/components/settings/ranks/rank-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Create() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('New rank')} />
            <h1 className="sr-only">{t('New rank')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New rank')}
                    description={t('Add a new rank reference record')}
                />
                <RankForm />
            </FormPage>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        { title: 'Ranks', href: RankController.index.url() },
        { title: 'New rank' },
    ],
};
