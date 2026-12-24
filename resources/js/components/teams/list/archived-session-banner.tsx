import { CalendarDays } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';

/** Shown when the rosters of a past session are listed. */
export function ArchivedSessionBanner({
    sessionName,
    currentSessionName,
}: {
    sessionName: string;
    currentSessionName: string;
}) {
    const { t } = useTranslation();

    return (
        <div className="shrink-0 rounded-md border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-sm text-amber-900 dark:border-amber-400/30 dark:text-amber-200">
            <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-amber-600 dark:text-amber-300" />
                <span className="font-medium">{t('Archived roster view')}</span>
                <span>·</span>
                <span>{sessionName}</span>
                <span>·</span>
                <span>
                    {t('Current session')}: {currentSessionName}
                </span>
            </div>
        </div>
    );
}
