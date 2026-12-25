import { Medal, Shield, Trophy, Users, UsersRound } from 'lucide-react';
import CoachController from '@/actions/App/Http/Controllers/CoachController';
import MemberController from '@/actions/App/Http/Controllers/MemberController';
import TeamController from '@/actions/App/Http/Controllers/TeamController';
import TournamentController from '@/actions/App/Http/Controllers/TournamentController';
import { useTranslation } from '@/hooks/use-translation';
import { coachesUrl } from './helpers';
import { CountCard, MetricsCard } from './stat-cards';
import type { Metric } from './stat-cards';
import type { DashboardSession, DashboardStats } from './types';

/** The numbers at the top. A card is left out when the user may not see its numbers. */
export function SummaryCards({
    stats: { members, coaches, teams, tournaments, medals },
    session,
}: {
    stats: DashboardStats;
    session: DashboardSession | null;
}) {
    const { t } = useTranslation();

    const teamFilter = session ? { session_id: session.id } : {};
    const teamsUrl = TeamController.index.url({
        query: { filter: teamFilter },
    });
    const inactiveTeamsUrl = TeamController.index.url({
        query: { filter: { ...teamFilter, is_active: '0' } },
    });

    function statusMetrics(
        counts: { total: number; active: number; inactive: number },
        urls: { total: string; active: string; inactive: string },
    ): Metric[] {
        return [
            {
                label: t('Total'),
                value: counts.total,
                href: urls.total,
                tone: 'total',
            },
            {
                label: t('Active'),
                value: counts.active,
                href: urls.active,
                tone: 'active',
            },
            {
                label: t('Inactive'),
                value: counts.inactive,
                href: urls.inactive,
                tone: 'inactive',
            },
        ];
    }

    function inSelectedSession(count: number): string | undefined {
        return session ? `${count} ${t('selected session')}` : undefined;
    }

    return (
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {members && (
                <MetricsCard
                    title={t('Members')}
                    icon={Users}
                    color="#6366f1"
                    metrics={statusMetrics(members, {
                        total: MemberController.index.url(),
                        active: MemberController.index.url({
                            query: {
                                filter: {
                                    status_scope: 'active',
                                    current_status: 'ACTIVE',
                                },
                            },
                        }),
                        inactive: MemberController.index.url({
                            query: { filter: { status_scope: 'inactive' } },
                        }),
                    })}
                />
            )}
            {coaches && (
                <MetricsCard
                    title={t('Coaches')}
                    sub={
                        session
                            ? t('Active means assigned in selected session')
                            : undefined
                    }
                    icon={UsersRound}
                    color="#8b5cf6"
                    metrics={statusMetrics(coaches, {
                        total: CoachController.index.url(),
                        active: coachesUrl('active'),
                        inactive: coachesUrl('inactive'),
                    })}
                />
            )}
            {teams && (
                <MetricsCard
                    title={t('Teams')}
                    sub={inSelectedSession(teams.current_session)}
                    icon={Shield}
                    color="#0ea5e9"
                    metrics={statusMetrics(teams, {
                        total: teamsUrl,
                        active: teamsUrl,
                        inactive: inactiveTeamsUrl,
                    })}
                />
            )}
            {tournaments && (
                <CountCard
                    title={t('Tournaments')}
                    sub={inSelectedSession(tournaments.current_session)}
                    icon={Trophy}
                    color="#f59e0b"
                    count={tournaments.total}
                    href={TournamentController.index.url()}
                />
            )}
            {medals && (
                <MetricsCard
                    title={t('Medals')}
                    icon={Medal}
                    color="#f59e0b"
                    metrics={[
                        {
                            label: t('Total'),
                            value: medals.total,
                            tone: 'total',
                        },
                        { label: t('Gold'), value: medals.gold, tone: 'gold' },
                        {
                            label: t('Silver'),
                            value: medals.silver,
                            tone: 'silver',
                        },
                        {
                            label: t('Bronze'),
                            value: medals.bronze,
                            tone: 'bronze',
                        },
                    ]}
                />
            )}
        </div>
    );
}
