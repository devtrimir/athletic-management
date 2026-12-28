import { Camera, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { FileInput } from './file-input';
import { FILE_RULES } from './file-rules';
import type { Progress } from './upload-progress';
import { useFileDrop } from './use-file-drop';

/** Percentage in a circle, for places too small for a bar. */
function ProgressRing({ percentage }: { percentage: number }) {
    const { t } = useTranslation();

    return (
        <span
            role="progressbar"
            aria-label={t('Uploading…')}
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="absolute inset-0 flex items-center justify-center bg-black/60 text-white"
        >
            <svg viewBox="0 0 36 36" className="size-4/5 -rotate-90">
                <circle
                    cx="18"
                    cy="18"
                    r="15"
                    fill="none"
                    strokeWidth="3"
                    className="stroke-white/25"
                />
                <circle
                    cx="18"
                    cy="18"
                    r="15"
                    fill="none"
                    strokeWidth="3"
                    strokeLinecap="round"
                    pathLength="100"
                    strokeDasharray={`${percentage} 100`}
                    className="stroke-white transition-[stroke-dasharray] duration-200"
                />
            </svg>
            <span className="absolute text-[10px] font-medium tabular-nums">
                {percentage}%
            </span>
        </span>
    );
}

/** Photo of a person. Click it or drop a photo on it to choose a new one. */
export function PhotoTile({
    name,
    photoUrl,
    progress,
    className,
    onFiles,
    onRemove,
    children,
}: {
    name: string;
    photoUrl: string | null;
    progress: Progress;
    /** Size and corners, so the tile fits the page it is on. */
    className: string;
    onFiles: (files: File[]) => void;
    /** Shows a remove button on the corner when given. */
    onRemove?: () => void;
    /** Shown while there is no photo. */
    children: ReactNode;
}) {
    const { t } = useTranslation();
    const isSending = progress !== null;
    const label = photoUrl ? t('Update photo') : t('Upload photo');
    const { isDragging, dropProps } = useFileDrop({
        onFiles,
        disabled: isSending,
    });

    return (
        <div className="relative w-fit shrink-0">
            <label
                {...dropProps}
                title={label}
                className={cn(
                    'group relative flex cursor-pointer items-center justify-center overflow-hidden border bg-muted text-muted-foreground transition-colors has-focus-visible:border-ring has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50',
                    !photoUrl &&
                        'border-dashed border-input hover:border-muted-foreground/50',
                    isDragging && 'border-primary bg-primary/10',
                    isSending && 'pointer-events-none',
                    className,
                )}
            >
                <span className="sr-only">
                    {name ? `${label}: ${name}` : label}
                </span>
                {photoUrl ? (
                    <img
                        src={photoUrl}
                        alt={name}
                        className="size-full object-cover"
                    />
                ) : (
                    children
                )}
                {photoUrl && !isSending && (
                    <span
                        className={cn(
                            'absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100 group-has-focus-visible:opacity-100',
                            isDragging && 'opacity-100',
                        )}
                    >
                        <Camera className="size-5" />
                    </span>
                )}
                {isSending && (
                    <ProgressRing
                        percentage={Math.round(progress.percentage ?? 0)}
                    />
                )}
                <FileInput
                    rule={FILE_RULES.profilePhoto}
                    disabled={isSending}
                    onFiles={onFiles}
                />
            </label>
            {photoUrl && onRemove && !isSending && (
                <button
                    type="button"
                    title={t('Remove photo')}
                    onClick={onRemove}
                    className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm transition-colors hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                    <X className="size-3.5" />
                </button>
            )}
        </div>
    );
}
