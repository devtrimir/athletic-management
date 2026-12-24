import { RotateCcw } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';

export function ArchivedMemberNotice() {
    const { t } = useTranslation();

    return (
        <div className="flex items-center gap-2.5 rounded-lg border border-amber-300 bg-amber-50/90 p-3.5 text-sm text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
            <RotateCcw className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
            <div>
                <span className="font-semibold">
                    {t('Archived Member Record')}:
                </span>{' '}
                <span>
                    {t(
                        'This member is archived (deleted) and has been decoupled from active rosters.',
                    )}
                </span>
            </div>
        </div>
    );
}
