import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import type { UploadItem } from './types';

function UploadStatusIcon({ status }: { status: UploadItem['status'] }) {
    switch (status) {
        case 'done':
            return <CheckCircle2 className="size-4 text-green-500" />;
        case 'error':
            return <XCircle className="size-4 text-destructive" />;
        case 'uploading':
            return (
                <Loader2 className="size-4 animate-spin text-muted-foreground" />
            );
    }
}

export function UploadQueueItem({
    item,
    onDismiss,
}: {
    item: UploadItem;
    onDismiss: () => void;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex items-center gap-3 rounded-lg border bg-muted/30 px-3 py-2">
            {/* Status icon */}
            <div className="shrink-0">
                <UploadStatusIcon status={item.status} />
            </div>

            {/* Filename + progress */}
            <div className="min-w-0 flex-1 space-y-1">
                <p className="truncate text-xs font-medium">{item.file.name}</p>
                {item.status === 'uploading' && (
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-primary transition-all duration-150"
                            style={{
                                width: `${item.progress}%`,
                            }}
                        />
                    </div>
                )}
                {item.status === 'done' && (
                    <p className="text-[11px] text-green-600">
                        {t('Upload complete')}
                    </p>
                )}
                {item.status === 'error' && item.error && (
                    <p className="text-[11px] text-destructive">{item.error}</p>
                )}
            </div>

            {/* Dismiss when not actively uploading */}
            {item.status !== 'uploading' && (
                <button
                    type="button"
                    className="shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground"
                    onClick={onDismiss}
                    aria-label={t('Dismiss')}
                >
                    <XCircle className="size-3.5" />
                </button>
            )}
        </div>
    );
}
