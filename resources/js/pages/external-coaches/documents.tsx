import { Head, setLayoutProps, usePage } from '@inertiajs/react';
import {
    index,
    show,
} from '@/actions/App/Http/Controllers/ExternalCoachController';
import type { CoachDocument } from '@/components/external-coaches/documents/document-viewer';
import { DocumentsCard } from '@/components/external-coaches/documents/documents-card';
import { ExternalCoachProfileLayout } from '@/components/external-coaches/show/profile-layout';
import type { ExternalCoachProfile } from '@/components/external-coaches/show/types';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachesDocuments({
    externalCoach: coach,
    documents,
}: {
    externalCoach: ExternalCoachProfile;
    documents: CoachDocument[];
}) {
    const { t } = useTranslation();
    const { permissions } = usePage().props.auth;

    setLayoutProps({
        breadcrumbs: [
            { title: t('External coaches'), href: index.url() },
            { title: coach.name, href: show.url(coach.id) },
            { title: t('Documents') },
        ],
    });

    return (
        <>
            <Head title={`${coach.name} - ${t('Documents')}`} />

            <ExternalCoachProfileLayout coach={coach} current="documents">
                <DocumentsCard
                    coachId={coach.id}
                    documents={documents}
                    canEdit={permissions.includes('external-coaches.update')}
                />
            </ExternalCoachProfileLayout>
        </>
    );
}
