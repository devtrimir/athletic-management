import { Head, setLayoutProps } from '@inertiajs/react';
import TeamController from '@/actions/App/Http/Controllers/TeamController';
import Heading from '@/components/heading';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { TeamForm } from '@/components/teams/form/team-form';
import type {
    EditableTeam,
    TeamFormOptions,
} from '@/components/teams/form/types';
import {
    TEAM_FORM_ID,
    useTeamForm,
} from '@/components/teams/form/use-team-form';
import { useTranslation } from '@/hooks/use-translation';

export default function TeamsEdit({
    team,
    ...options
}: TeamFormOptions & { team: EditableTeam }) {
    const { t } = useTranslation();
    const form = useTeamForm(team);

    setLayoutProps({
        breadcrumbs: [
            { title: t('Teams'), href: TeamController.index.url() },
            { title: team.name, href: TeamController.show.url(team) },
            { title: t('Edit team') },
        ],
    });

    return (
        <>
            <Head title={t('Edit team')} />
            <h1 className="sr-only">{t('Edit team')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Edit team')}
                    description={team.name}
                />
                <TeamForm form={form} options={options} />
                <FormActionBar
                    formId={TEAM_FORM_ID}
                    title={form.data.name || team.name}
                    note={t(
                        'Use the team page to assign or change the current incharge with history tracking.',
                    )}
                    submitLabel={t('Save team')}
                    isSaving={form.processing}
                    cancelUrl={TeamController.show.url(team)}
                />
            </FormPage>
        </>
    );
}
