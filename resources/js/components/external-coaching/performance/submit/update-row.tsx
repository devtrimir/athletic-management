import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { ReviewBadge } from '../../portal/review-badge';
import { ReviewRemarks } from '../../portal/review-remarks';
import { LevelBadge, ScoreBadge } from '../performance-badges';
import type { PerformanceUpdate } from './types';

export function UpdateRow({ update }: { update: PerformanceUpdate }) {
    const { t } = useTranslation();
    const { performance_level: level, performance_score: score } = update;

    return (
        <article className="grid gap-3 px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1fr)_160px] md:items-center">
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="min-w-0 truncate font-medium">
                        {update.member.full_name}
                    </h3>
                    <ReviewBadge status={update.review_status} />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <span>{formatDate(update.update_date)}</span>
                    <span>·</span>
                    <span>{update.sport.name}</span>
                    {level && (
                        <>
                            <span>·</span>
                            <LevelBadge level={level} />
                        </>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-2 md:justify-end">
                {score ? (
                    <ScoreBadge score={score} />
                ) : (
                    <span className="text-sm text-muted-foreground">
                        {t('No score')}
                    </span>
                )}
            </div>
            {update.review_remarks && (
                <div className="md:col-span-2">
                    <ReviewRemarks remarks={update.review_remarks} />
                </div>
            )}
        </article>
    );
}
