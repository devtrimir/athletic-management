import { CheckCircle2, Loader2, X, XCircle } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { formatBytes } from './helpers';
import type { UploadItem } from './types';

function UploadStatusIcon({ status }: { status: UploadItem['status'] }) {
    switch (status) {
        case 'waiting':
            return null;
        case 'uploading':
            return (
                <Loader2 className="size-4 animate-spin text-muted-foreground" />
            );
        case 'done':
            return <CheckCircle2 className="size-4 text-green-600" />;
        case 'error':
        case 'rejected':
            return <XCircle className="size-4 text-destructive" />;
    }
}

function LocalPreview({ file }: { file: File }) {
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

function UploadRow({
    item,
    onRemove,
}: {
    item: UploadItem;
    onRemove: () => void;
}) {
    const { t } = useTranslation();

    return (
        <li className="flex items-center gap-3 px-3 py-2">
            <LocalPreview file={item.file} />
            <div className="min-w-0 flex-1 space-y-1">
                <p className="truncate text-sm font-medium">{item.file.name}</p>
                {item.status === 'uploading' ? (
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-primary transition-all duration-150"
                            style={{ width: `${item.progress}%` }}
                        />
                    </div>
                ) : (
                    <p
                        className={`text-xs ${item.error ? 'text-destructive' : 'text-muted-foreground'}`}
                    >
                        {item.error ?? formatBytes(item.file.size)}
                    </p>
                )}
            </div>
            <UploadStatusIcon status={item.status} />
            {item.status !== 'uploading' && (
                <button
                    type="button"
                    className="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    onClick={onRemove}
                    aria-label={t('Dismiss')}
                >
                    <X className="size-4" />
                </button>
            )}
        </li>
    );
}

export function UploadQueue({
    items,
    onRemove,
}: {
    items: UploadItem[];
    onRemove: (localId: string) => void;
}) {
    if (items.length === 0) {
        return null;
    }

    return (
        <ul className="max-h-64 divide-y overflow-y-auto rounded-lg border">
            {items.map((item) => (
                <UploadRow
                    key={item.localId}
                    item={item}
                    onRemove={() => onRemove(item.localId)}
                />
            ))}
        </ul>
    );
}
