import { Head, setLayoutProps } from '@inertiajs/react';
import SportController from '@/actions/App/Http/Controllers/Settings/SportController';
import Heading from '@/components/heading';
import { SportForm } from '@/components/settings/sports/sport-form';
import type { EditableSport } from '@/components/settings/sports/sport-form';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function Edit({ sport }: { sport: EditableSport }) {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [
            {
                title: 'Sports',
                href: SportController.index.url(),
            },
            {
                title: sport.name,
                href: SportController.edit.url(sport.id),
            },
        ],
    });

    return (
        <>
            <Head title={`Edit ${sport.name}`} />
            <h1 className="sr-only">Edit {sport.name}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={`${t('Edit')} ${sport.name}`}
                    description={t('Update sport discipline details')}
                />
                <SportForm sport={sport} />
            </FormPage>
        </>
    );
}
