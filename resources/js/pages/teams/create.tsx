import { Head, setLayoutProps } from '@inertiajs/react';
import TeamController from '@/actions/App/Http/Controllers/TeamController';
import Heading from '@/components/heading';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { TeamForm } from '@/components/teams/form/team-form';
import type { TeamFormOptions } from '@/components/teams/form/types';
import {
    TEAM_FORM_ID,
    useTeamForm,
} from '@/components/teams/form/use-team-form';
import { useTranslation } from '@/hooks/use-translation';

export default function TeamsCreate(options: TeamFormOptions) {
    const { t } = useTranslation();
    const form = useTeamForm();

    setLayoutProps({
        breadcrumbs: [
            { title: t('Teams'), href: TeamController.index.url() },
            { title: t('New team') },
        ],
    });

    return (
        <>
            <Head title={t('New team')} />
            <h1 className="sr-only">{t('New team')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New team')}
                    description={t('Create a new team')}
                />
                <TeamForm form={form} options={options} />
                <FormActionBar
                    formId={TEAM_FORM_ID}
                    title={form.data.name || t('New team')}
                    note={t(
                        'Assign the team incharge after creating the team so history can be tracked properly.',
                    )}
                    submitLabel={t('Save team')}
                    isSaving={form.processing}
                    cancelUrl={TeamController.index.url()}
                />
            </FormPage>
        </>
    );
}
