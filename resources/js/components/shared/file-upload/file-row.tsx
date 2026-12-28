import type { ReactNode } from 'react';
import { cn, fileSizeLabel } from '@/lib/utils';
import { FileThumbnail } from './file-thumbnail';
import { UploadProgress } from './upload-progress';
import type { Progress } from './upload-progress';

/** One chosen file with its size, or its progress while it is sent. */
export function FileRow({
    file,
    progress = null,
    error,
    className,
    children,
}: {
    file: File;
    progress?: Progress;
    /** Shown in place of the size. */
    error?: string;
    className?: string;
    /** Buttons or a status icon on the right. */
    children?: ReactNode;
}) {
    return (
        <div
            className={cn(
                'flex min-w-0 items-center gap-3 rounded-lg border bg-card p-2.5',
                className,
            )}
        >
            <FileThumbnail file={file} className="size-10 rounded-md border" />
            <div className="min-w-0 flex-1 space-y-0.5">
                <p className="truncate text-sm font-medium" title={file.name}>
                    {file.name}
                </p>
                {progress ? (
                    <UploadProgress progress={progress} />
                ) : (
                    <p
                        className={cn(
                            'text-xs text-muted-foreground',
                            error && 'text-destructive',
                        )}
                    >
                        {error ?? fileSizeLabel(file.size)}
                    </p>
                )}
            </div>
            {children}
        </div>
    );
}
