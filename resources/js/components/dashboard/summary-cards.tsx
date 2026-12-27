import { Medal, Shield, Trophy, Users, UsersRound } from 'lucide-react';
import MemberController from '@/actions/App/Http/Controllers/MemberController';
import TeamController from '@/actions/App/Http/Controllers/TeamController';
import TournamentController from '@/actions/App/Http/Controllers/TournamentController';
import { useTranslation } from '@/hooks/use-translation';
import { coachesUrl } from './helpers';
import { CountCard, MetricsCard } from './stat-cards';
import type { Metric } from './stat-cards';
import type {
    DashboardSession,
    DashboardStats,
    SessionKind,
    StatusCounts,
} from './types';

/** The numbers at the top. A card is left out when the user may not see its numbers. */
export function SummaryCards({
    stats: { members, coaches, teams, tournaments, medals },
    session,
    kind,
}: {
    stats: DashboardStats;
    session: DashboardSession | null;
    kind: SessionKind;
}) {
    const { t } = useTranslation();

    /** The total opens nothing, because no list shows active and inactive together. */
    function statusMetrics(
        counts: StatusCounts,
        urls?: { active: string; inactive: string },
    ): Metric[] {
        return [
            { label: t('Total'), value: counts.total, tone: 'total' },
            {
                label: t('Active'),
                value: counts.active,
                href: urls?.active,
                tone: 'active',
            },
            {
                label: t('Inactive'),
                value: counts.inactive,
                href: urls?.inactive,
                tone: 'inactive',
            },
        ];
    }

    /** The lists of members and coaches only know who is active today. */
    function todaysUrls(urls: { active: string; inactive: string }) {
        return kind === 'current' ? urls : undefined;
    }

    /** Without a session all these numbers are zero, but the lists are not empty. */
    function teamUrls(sessionId: number) {
        const filter = { session_id: sessionId };

        return {
            active: TeamController.index.url({ query: { filter } }),
            inactive: TeamController.index.url({
                query: { filter: { ...filter, is_active: '0' } },
            }),
        };
    }

    return (
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {members && (
                <MetricsCard
                    title={t('Members')}
                    icon={Users}
                    color="#6366f1"
                    metrics={statusMetrics(
                        members,
                        todaysUrls({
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
                        }),
                    )}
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
                    metrics={statusMetrics(
                        coaches,
                        todaysUrls({
                            active: coachesUrl('active'),
                            inactive: coachesUrl('inactive'),
                        }),
                    )}
                />
            )}
            {teams && (
                <MetricsCard
                    title={t('Teams')}
                    icon={Shield}
                    color="#0ea5e9"
                    metrics={statusMetrics(
                        teams,
                        session ? teamUrls(session.id) : undefined,
                    )}
                />
            )}
            {tournaments && (
                <CountCard
                    title={t('Tournaments')}
                    icon={Trophy}
                    color="#f59e0b"
                    count={tournaments.total}
                    href={TournamentController.index.url({
                        query: { filter: { session_id: session?.id } },
                    })}
                />
            )}
            {medals && (
                <MetricsCard
                    title={t('Medals')}
                    isWide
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
                        {
                            label: t('Merit'),
                            value: medals.merit,
                            tone: 'merit',
                        },
                    ]}
                />
            )}
        </div>
    );
}
