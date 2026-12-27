import { Head } from '@inertiajs/react';
import SportSessionController from '@/actions/App/Http/Controllers/Settings/SportSessionController';
import Heading from '@/components/heading';
import { SessionForm } from '@/components/settings/sessions/session-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Create() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('New sport session')} />
            <h1 className="sr-only">{t('New sport session')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New sport session')}
                    description={t('Add a new sport session year')}
                />
                <SessionForm />
            </FormPage>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        {
            title: 'Sport sessions',
            href: SportSessionController.index.url(),
        },
        {
            title: 'New session',
        },
    ],
};
