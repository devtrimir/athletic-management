import { Head } from '@inertiajs/react';
import SportController from '@/actions/App/Http/Controllers/Settings/SportController';
import Heading from '@/components/heading';
import { SportForm } from '@/components/settings/sports/sport-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Create() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('New sport')} />
            <h1 className="sr-only">{t('New sport')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New sport')}
                    description={t('Add a new sport discipline')}
                />
                <SportForm />
            </FormPage>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        {
            title: 'Sports',
            href: SportController.index.url(),
        },
        {
            title: 'New sport',
        },
    ],
};
