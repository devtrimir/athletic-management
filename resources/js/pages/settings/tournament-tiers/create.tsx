import { Head } from '@inertiajs/react';
import TournamentTierController from '@/actions/App/Http/Controllers/Settings/TournamentTierController';
import Heading from '@/components/heading';
import { TierForm } from '@/components/settings/tournament-tiers/tier-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Create() {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('New tournament tier')} />
            <h1 className="sr-only">{t('New tournament tier')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New tournament tier')}
                    description={t('Add a new reference tournament tier')}
                />
                <TierForm />
            </FormPage>
        </>
    );
}

Create.layout = {
    breadcrumbs: [
        {
            title: 'Tournament Tiers',
            href: TournamentTierController.index.url(),
        },
        {
            title: 'New tier',
        },
    ],
};
