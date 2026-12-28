import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

/** The progress of an Inertia form or visit, which is null when nothing is sent. */
export type Progress = { percentage?: number } | null;

/** Bar with the percentage while files are being sent. */
export function UploadProgress({
    progress,
    className,
}: {
    progress: Progress;
    className?: string;
}) {
    const { t } = useTranslation();

    if (!progress) {
        return null;
    }

    const percentage = Math.round(progress.percentage ?? 0);
    const isSent = percentage >= 100;

    return (
        <div className={cn('flex items-center gap-2', className)}>
            <div
                role="progressbar"
                aria-label={t('Uploading…')}
                aria-valuenow={percentage}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted"
            >
                <div
                    className={cn(
                        'h-full rounded-full bg-primary transition-[width] duration-200',
                        isSent && 'motion-safe:animate-pulse',
                    )}
                    style={{ width: `${percentage}%` }}
                />
            </div>
            {/* The file has arrived, but the server is still working on it. */}
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                {isSent ? t('Saving…') : `${percentage}%`}
            </span>
        </div>
    );
}
