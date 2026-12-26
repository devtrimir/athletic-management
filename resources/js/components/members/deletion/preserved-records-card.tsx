import { CheckCircle2, Shield, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import type { DeletionImpact } from './types';

function CountBadge({ count, label }: { count: number; label: string }) {
    return (
        <Badge
            variant="secondary"
            className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
        >
            {count} {label}
        </Badge>
    );
}

/** Records that stay in the archive when the member is deleted. */
export function PreservedRecordsCard({
    summary,
}: {
    summary: DeletionImpact['summary'];
}) {
    const { t } = useTranslation();

    return (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5 dark:border-emerald-900/40 dark:bg-emerald-950/20">
            <div className="flex items-start gap-2.5">
                <Shield className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div className="flex-1 space-y-1.5">
                    <h4 className="flex items-center gap-1.5 text-sm font-medium text-emerald-900 dark:text-emerald-200">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        {t('Historical Records Preserved in Archive')}
                    </h4>
                    <div className="flex flex-wrap gap-2 pt-1 text-xs">
                        <CountBadge
                            count={summary.participations_count}
                            label={t('Participations')}
                        />
                        <Badge
                            variant="secondary"
                            className="flex items-center gap-1 bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
                        >
                            <Trophy className="h-3 w-3" />
                            {summary.medals.total} {t('Medals')} (🥇
                            {summary.medals.gold} 🥈
                            {summary.medals.silver} 🥉
                            {summary.medals.bronze})
                        </Badge>
                        <CountBadge
                            count={summary.special_achievements_count}
                            label={t('Special Recognitions')}
                        />
                        <CountBadge
                            count={summary.promotions_count}
                            label={t('Promotions')}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
