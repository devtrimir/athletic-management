import { formatDate } from '@/lib/dates';
import { LevelBadge, ScoreBadge } from '../performance/performance-badges';
import { ReviewBadge } from '../portal/review-badge';
import { Tag } from '../portal/tag';
import { ReviewRemarks } from './review-remarks';
import type { AthletePerformanceUpdate } from './types';

export function PerformanceRecord({
    update,
}: {
    update: AthletePerformanceUpdate;
}) {
    return (
        <article className="grid gap-2 px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-medium">
                    {formatDate(update.update_date)}
                </div>
                {update.performance_score ? (
                    <ScoreBadge score={update.performance_score} />
                ) : null}
            </div>
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <Tag>{update.sport.name}</Tag>
                {update.performance_level && (
                    <LevelBadge level={update.performance_level} />
                )}
                <ReviewBadge status={update.review_status} />
            </div>
            <p className="text-sm text-muted-foreground">
                {update.training_summary}
            </p>
            {update.improvement_notes && (
                <p className="text-sm text-muted-foreground">
                    {update.improvement_notes}
                </p>
            )}
            <ReviewRemarks remarks={update.review_remarks} />
        </article>
    );
}
