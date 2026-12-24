import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import type { DeletionImpact } from './types';

/** Says whether the archived member may be deleted for good. */
export function PurgeEligibility({ impact }: { impact: DeletionImpact }) {
    const { t } = useTranslation();

    if (impact.has_connections) {
        return (
            <div className="flex items-start gap-2.5 rounded-lg border border-destructive/20 bg-destructive/10 p-3.5 text-xs text-destructive">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                <div className="space-y-1">
                    <p className="text-xs font-semibold">
                        {t('Permanent deletion is blocked')}
                    </p>
                    <p>
                        {t(
                            'This athlete has historical records (:medals medals, :participations participations, or past rosters). To preserve official police sports records, permanent purge is disabled. You can restore the athlete instead.',
                        )
                            .replace(
                                ':medals',
                                String(impact.summary.medals.total),
                            )
                            .replace(
                                ':participations',
                                String(impact.summary.participations_count),
                            )}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <div>
                <p className="font-semibold">{t('Zero Connections Found')}</p>
                <p className="mt-0.5">
                    {t(
                        'This record has no linked tournament participations, medals, or coaching assignments. It can be safely restored or permanently purged.',
                    )}
                </p>
            </div>
        </div>
    );
}
