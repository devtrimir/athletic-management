import { useTranslation } from '@/hooks/use-translation';
import { translateValue } from '@/lib/external-coaching';
import type { SessionView } from './helpers';
import { TeamHeaderActions } from './team-header-actions';
import type { Session, Team, TeamSessionStatus } from './types';

const SESSION_VIEWS: Record<
    SessionView,
    { label: string; badge: string; dot: string }
> = {
    none: {
        label: 'Session context unavailable',
        badge: 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100',
        dot: 'bg-slate-500',
    },
    current: {
        label: 'Current session view',
        badge: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950 dark:text-emerald-100',
        dot: 'bg-emerald-500',
    },
    archived: {
        label: 'Archived session view',
        badge: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/70 dark:bg-amber-950 dark:text-amber-100',
        dot: 'bg-amber-500',
    },
};

type Props = {
    team: Team;
    sessions: Session[];
    selectedSessionId: number | null;
    selectedSession: Session | undefined;
    sessionView: SessionView;
    sessionStatus: TeamSessionStatus;
    playerCount: number;
    coachCount: number;
    removedCount: number;
    onPrint: () => void;
    onClone?: () => void;
    onToggleSession: () => void;
};

export function TeamProfileHeader({
    team,
    sessions,
    selectedSessionId,
    selectedSession,
    sessionView,
    sessionStatus,
    playerCount,
    coachCount,
    removedCount,
    onPrint,
    onClone,
    onToggleSession,
}: Props) {
    const { t } = useTranslation();
    const view = SESSION_VIEWS[sessionView];
    const cards = [
        {
            label: t('Players'),
            value: playerCount,
            classes:
                'bg-sky-50/80 border-sky-200/80 text-sky-900 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-100',
        },
        {
            label: t('Coaches'),
            value: coachCount,
            classes:
                'bg-emerald-50/80 border-emerald-200/80 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-100',
        },
        {
            label: t('Removed'),
            value: removedCount,
            classes:
                'bg-amber-50/80 border-amber-200/80 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-100',
        },
        {
            label: t('Session'),
            value:
                selectedSession?.name ??
                team.session?.name ??
                t('Not selected'),
            classes:
                'bg-violet-50/80 border-violet-200/80 text-violet-900 dark:bg-violet-950/40 dark:border-violet-800 dark:text-violet-100',
        },
    ];

    return (
        <section className="relative overflow-hidden rounded-2xl border bg-card shadow-sm">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-slate-200 dark:bg-slate-700" />
            <div className="pointer-events-none absolute inset-0 bg-muted/10" />
            <div className="relative grid gap-5 p-5 md:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,520px)] lg:items-start">
                <div className="space-y-4">
                    <div className="space-y-2">
                        <div className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium tracking-wide text-sky-700 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-200">
                            {translateValue(team.location_type, t)}
                        </div>
                        <h1 className="text-3xl font-semibold tracking-tight">
                            {team.name}
                        </h1>
                        <div className="text-sm text-muted-foreground">
                            {team.sport?.name ??
                                team.location_label ??
                                t('Team roster')}
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {selectedSession?.name ?? t('No session selected')}
                        </p>
                        <div
                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${view.badge}`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${view.dot}`}
                            />
                            {t(view.label)}
                        </div>
                    </div>
                    <TeamHeaderActions
                        teamId={team.id}
                        sessions={sessions}
                        selectedSessionId={selectedSessionId}
                        sessionStatus={sessionStatus}
                        onPrint={onPrint}
                        onClone={onClone}
                        onToggleSession={onToggleSession}
                    />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                    {cards.map((card) => (
                        <div
                            key={card.label}
                            className={`rounded-lg border ${card.classes} p-3`}
                        >
                            <p className="text-xs font-medium tracking-wide text-inherit uppercase opacity-90">
                                {card.label}
                            </p>
                            <p className="mt-2 text-lg font-semibold text-inherit">
                                {card.value}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
