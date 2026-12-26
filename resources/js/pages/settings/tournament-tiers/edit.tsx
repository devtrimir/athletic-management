import { Head, setLayoutProps } from '@inertiajs/react';
import TournamentTierController from '@/actions/App/Http/Controllers/Settings/TournamentTierController';
import Heading from '@/components/heading';
import { TierForm } from '@/components/settings/tournament-tiers/tier-form';
import type { Tier } from '@/components/settings/tournament-tiers/tier-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Edit({ tier }: { tier: Tier }) {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [
            {
                title: 'Tournament Tiers',
                href: TournamentTierController.index.url(),
            },
            {
                title: tier.label_en,
                href: TournamentTierController.edit.url(tier.id),
            },
        ],
    });

    return (
        <>
            <Head title={`${t('Edit')} ${tier.label_en}`} />
            <h1 className="sr-only">
                {t('Edit')} {tier.label_en}
            </h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={`${t('Edit')} ${tier.label_en}`}
                    description={t('Update tournament tier details')}
                />
                <TierForm tier={tier} />
            </FormPage>
        </>
    );
}
