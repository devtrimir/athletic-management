import { FileSpreadsheet, FileText } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn, fileSizeLabel } from '@/lib/utils';
import { UploadProgress } from './upload-progress';
import type { Progress } from './upload-progress';

/** Small picture of a chosen photo, or an icon for other files. */
function FileThumbnail({ file }: { file: File }) {
    if (!file.type.startsWith('image/')) {
        const Icon = /\.(xlsx?|csv)$/i.test(file.name)
            ? FileSpreadsheet
            : FileText;

        return (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md border bg-muted text-muted-foreground">
                <Icon className="size-5" />
            </span>
        );
    }

    return (
        <img
            alt=""
            className="size-10 shrink-0 rounded-md border bg-muted object-cover"
            ref={(image) => {
                if (!image) {
                    return;
                }

                const url = URL.createObjectURL(file);
                image.src = url;

                return () => URL.revokeObjectURL(url);
            }}
        />
    );
}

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
            <FileThumbnail file={file} />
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
