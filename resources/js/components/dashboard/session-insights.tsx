import { useTranslation } from '@/hooks/use-translation';
import { MedalChart } from './medal-chart';
import { MemberCharts } from './member-charts';
import type { DashboardStats, SessionKind } from './types';

const TITLES: Record<SessionKind, string> = {
    current: 'Current Session Insights',
    selected: 'Selected Session Insights',
    none: 'Dashboard Insights',
};

/** The charts below the numbers. */
export function SessionInsights({
    stats: { members, medals },
    kind,
}: {
    stats: DashboardStats;
    kind: SessionKind;
}) {
    const { t } = useTranslation();

    if (!members && !medals) {
        return null;
    }

    return (
        <section className="space-y-3">
            <div>
                <h2 className="text-base font-semibold">{t(TITLES[kind])}</h2>
                <p className="text-sm text-muted-foreground">
                    {kind === 'none'
                        ? t(
                              'No current session is configured; charts use available totals.',
                          )
                        : t(
                              'Operational view for the selected sports session.',
                          )}
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-4">
                {members && <MemberCharts members={members} />}
                {medals && <MedalChart medals={medals} kind={kind} />}
            </div>
        </section>
    );
}
