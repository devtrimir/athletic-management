import { Head, setLayoutProps } from '@inertiajs/react';
import { index } from '@/actions/App/Http/Controllers/ExternalCoachController';
import { ExternalCoachOverviewTab } from '@/components/external-coaches/show/overview-tab';
import { ExternalCoachProfileLayout } from '@/components/external-coaches/show/profile-layout';
import type { ExternalCoach } from '@/components/external-coaches/show/types';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachesShow({
    externalCoach: coach,
}: {
    externalCoach: ExternalCoach;
}) {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [
            { title: t('External coaches'), href: index.url() },
            { title: coach.name },
        ],
    });

    return (
        <>
            <Head title={coach.name} />

            <ExternalCoachProfileLayout coach={coach} current="overview">
                <ExternalCoachOverviewTab coach={coach} />
            </ExternalCoachProfileLayout>
        </>
    );
}
