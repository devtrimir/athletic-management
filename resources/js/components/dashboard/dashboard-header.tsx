import { router } from '@inertiajs/react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';
import type { DashboardSession, SessionKind, SessionOption } from './types';

/** Page title with the session the numbers belong to and the choice of another one. */
export function DashboardHeader({
    kind,
    session,
    sessions,
}: {
    kind: SessionKind;
    session: DashboardSession | null;
    sessions: SessionOption[];
}) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight">
                    {t('Dashboard')}
                </h1>
                {session && (
                    <p className="text-sm text-muted-foreground">
                        {kind === 'current'
                            ? t('Current Session')
                            : t('Selected Session')}
                        :{' '}
                        <span className="font-medium text-foreground">
                            {session.name}
                        </span>
                    </p>
                )}
            </div>

            {sessions.length > 0 && (
                <SessionSelect session={session} sessions={sessions} />
            )}
        </div>
    );
}

function SessionSelect({
    session,
    sessions,
}: {
    session: DashboardSession | null;
    sessions: SessionOption[];
}) {
    const { t } = useTranslation();

    function openSession(sessionId: string): void {
        router.get(
            dashboard.url(),
            { session_id: sessionId },
            { preserveScroll: true, preserveState: true },
        );
    }

    return (
        <div className="flex w-full flex-col gap-1 sm:w-auto sm:items-end">
            <label
                htmlFor="dashboard-session"
                className="text-xs font-medium text-muted-foreground"
            >
                {t('Session')}
            </label>
            <Select
                value={session ? String(session.id) : ''}
                onValueChange={openSession}
            >
                <SelectTrigger
                    id="dashboard-session"
                    className="h-9 w-full sm:w-56"
                >
                    <SelectValue placeholder={t('Select session')} />
                </SelectTrigger>
                <SelectContent align="end">
                    {sessions.map((option) => (
                        <SelectItem key={option.id} value={String(option.id)}>
                            {option.name}
                            {option.is_current ? ` (${t('Current')})` : ''}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
