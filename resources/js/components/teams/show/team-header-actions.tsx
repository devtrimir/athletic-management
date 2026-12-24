import { Link, router } from '@inertiajs/react';
import { AlertTriangle, Copy, Download, Printer } from 'lucide-react';
import { edit, show } from '@/actions/App/Http/Controllers/TeamController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { teamExportUrl } from './team-print';
import type { Session, TeamSessionStatus } from './types';

type Props = {
    teamId: number;
    sessions: Session[];
    selectedSessionId: number | null;
    sessionStatus: TeamSessionStatus;
    onPrint: () => void;
    /** Left out when there is no later session to carry the roster to. */
    onClone?: () => void;
    onToggleSession: () => void;
};

export function TeamHeaderActions({
    teamId,
    sessions,
    selectedSessionId,
    sessionStatus,
    onPrint,
    onClone,
    onToggleSession,
}: Props) {
    const { t } = useTranslation();
    const isSessionActive = sessionStatus.status === 'active';

    function changeSession(sessionId: string) {
        router.get(
            show.url(teamId),
            { 'filter[session_id]': sessionId },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            <Select
                value={selectedSessionId ? String(selectedSessionId) : ''}
                onValueChange={changeSession}
            >
                <SelectTrigger className="w-52">
                    <SelectValue placeholder={t('Session')} />
                </SelectTrigger>
                <SelectContent>
                    {sessions.map((session) => (
                        <SelectItem key={session.id} value={String(session.id)}>
                            {session.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Badge
                variant={isSessionActive ? 'default' : 'secondary'}
                className={isSessionActive ? 'bg-emerald-600 text-white' : ''}
            >
                {sessionStatus.label}
            </Badge>
            <Button
                variant="outline"
                size="sm"
                onClick={() => {
                    window.location.href = teamExportUrl(
                        teamId,
                        selectedSessionId,
                    );
                }}
            >
                <Download className="mr-1.5 h-4 w-4" />
                {t('Export')}
            </Button>
            <Button variant="outline" size="sm" onClick={onPrint}>
                <Printer className="mr-1.5 h-4 w-4" />
                {t('Print')}
            </Button>
            {onClone && (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={onClone}
                    title={t('Carry roster forward (⌘⇧D)')}
                >
                    <Copy className="mr-1.5 h-4 w-4" />
                    {t('Carry forward')}
                </Button>
            )}
            <Button
                variant="outline"
                size="sm"
                onClick={onToggleSession}
                disabled={!selectedSessionId}
            >
                <AlertTriangle className="mr-1.5 h-4 w-4" />
                {isSessionActive
                    ? t('Mark session inactive')
                    : t('Mark session active')}
            </Button>
            <Button variant="outline" size="sm" asChild>
                <Link href={edit.url(teamId)}>{t('Edit')}</Link>
            </Button>
        </div>
    );
}
