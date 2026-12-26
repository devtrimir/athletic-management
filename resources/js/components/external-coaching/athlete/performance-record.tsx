import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { LevelBadge, ScoreBadge } from '../performance/performance-badges';
import { ReviewBadge } from '../portal/review-badge';
import { ReviewRemarks } from '../portal/review-remarks';
import { Tag } from '../portal/tag';
import type { AthletePerformanceUpdate } from './types';

export function PerformanceRecord({
    update,
}: {
    update: AthletePerformanceUpdate;
}) {
    const { t } = useTranslation();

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
            <LabelledNote
                label={t('Injury or fitness notes')}
                text={update.injury_or_fitness_notes}
            />
            <LabelledNote label={t('Next focus')} text={update.next_focus} />
            <ReviewRemarks remarks={update.review_remarks} />
        </article>
    );
}

function LabelledNote({ label, text }: { label: string; text: string | null }) {
    if (!text) {
        return null;
    }

    return (
        <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{label}:</span> {text}
        </p>
    );
}
