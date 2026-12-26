import { Head, setLayoutProps } from '@inertiajs/react';
import TournamentController from '@/actions/App/Http/Controllers/TournamentController';
import Heading from '@/components/heading';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { TournamentForm } from '@/components/tournaments/form/tournament-form';
import type { TournamentEditProps } from '@/components/tournaments/form/types';
import {
    TOURNAMENT_FORM_ID,
    useTournamentForm,
} from '@/components/tournaments/form/use-tournament-form';
import { useTranslation } from '@/hooks/use-translation';

export default function TournamentsEdit({
    tournament,
    ...options
}: TournamentEditProps) {
    const { t } = useTranslation();
    const form = useTournamentForm(tournament);
    const tournamentUrl = TournamentController.show.url(tournament.id);

    setLayoutProps({
        breadcrumbs: [
            { title: t('Tournaments'), href: TournamentController.index.url() },
            { title: tournament.name, href: tournamentUrl },
            { title: t('Edit tournament') },
        ],
    });

    return (
        <>
            <Head title={t('Edit tournament')} />
            <h1 className="sr-only">{t('Edit tournament')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Edit tournament')}
                    description={t(
                        'Review and update tournament details, sports, and timing.',
                    )}
                />
                <TournamentForm form={form} options={options} />
                <FormActionBar
                    formId={TOURNAMENT_FORM_ID}
                    title={form.data.name || tournament.name}
                    note={t('Events are changed on the tournament page.')}
                    submitLabel={t('Update tournament')}
                    isSaving={form.processing}
                    cancelUrl={tournamentUrl}
                />
            </FormPage>
        </>
    );
}
