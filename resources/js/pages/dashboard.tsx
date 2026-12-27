import { Head } from '@inertiajs/react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { sessionKind } from '@/components/dashboard/helpers';
import { QuickLinks } from '@/components/dashboard/quick-links';
import { SessionInsights } from '@/components/dashboard/session-insights';
import { SummaryCards } from '@/components/dashboard/summary-cards';
import type {
    DashboardPermissions,
    DashboardSession,
    DashboardStats,
    SessionOption,
} from '@/components/dashboard/types';
import { Card, CardContent } from '@/components/ui/card';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';

export default function Dashboard({
    stats,
    permissions,
    currentSession,
    selectedSession,
    sessions,
}: {
    stats: DashboardStats;
    permissions: DashboardPermissions;
    currentSession: DashboardSession | null;
    selectedSession: DashboardSession | null;
    sessions: SessionOption[];
}) {
    const { t } = useTranslation();
    const kind = sessionKind(selectedSession, currentSession);
    const canViewAnything = Object.values(permissions).some(Boolean);

    return (
        <>
            <Head title={t('Dashboard')} />

            <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 py-4 md:py-6">
                <DashboardHeader
                    kind={kind}
                    session={selectedSession}
                    sessions={sessions}
                />

                {!canViewAnything && (
                    <Card>
                        <CardContent className="py-12 text-center text-muted-foreground">
                            {t('No data available')}
                        </CardContent>
                    </Card>
                )}

                <SummaryCards
                    stats={stats}
                    session={selectedSession}
                    kind={kind}
                />
                <SessionInsights stats={stats} kind={kind} />
                <QuickLinks permissions={permissions} />
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
