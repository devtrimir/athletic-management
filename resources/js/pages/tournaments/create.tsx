import { Head, setLayoutProps } from '@inertiajs/react';
import TournamentController from '@/actions/App/Http/Controllers/TournamentController';
import Heading from '@/components/heading';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { TournamentForm } from '@/components/tournaments/form/tournament-form';
import type { TournamentFormOptions } from '@/components/tournaments/form/types';
import {
    TOURNAMENT_FORM_ID,
    useTournamentForm,
} from '@/components/tournaments/form/use-tournament-form';
import { useTranslation } from '@/hooks/use-translation';

export default function TournamentsCreate(options: TournamentFormOptions) {
    const { t } = useTranslation();
    const form = useTournamentForm();

    setLayoutProps({
        breadcrumbs: [
            { title: t('Tournaments'), href: TournamentController.index.url() },
            { title: t('New tournament') },
        ],
    });

    return (
        <>
            <Head title={t('New tournament')} />
            <h1 className="sr-only">{t('New tournament')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New tournament')}
                    description={t(
                        'Create tournament details and add all sports that will have events.',
                    )}
                />
                <TournamentForm form={form} options={options} />
                <FormActionBar
                    formId={TOURNAMENT_FORM_ID}
                    title={form.data.name || t('New tournament')}
                    note={t(
                        'Events can be added from the tournament page after saving.',
                    )}
                    submitLabel={t('Create tournament')}
                    isSaving={form.processing}
                    cancelUrl={TournamentController.index.url()}
                />
            </FormPage>
        </>
    );
}
