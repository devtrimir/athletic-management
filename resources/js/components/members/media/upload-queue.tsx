import { CheckCircle2, Loader2, X, XCircle } from 'lucide-react';
import { FileRow } from '@/components/shared/file-upload/file-row';
import { useTranslation } from '@/hooks/use-translation';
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

function UploadRow({
    item,
    onRemove,
}: {
    item: UploadItem;
    onRemove: () => void;
}) {
    const { t } = useTranslation();

    return (
        <li>
            <FileRow
                file={item.file}
                progress={
                    item.status === 'uploading'
                        ? { percentage: item.progress }
                        : null
                }
                error={item.error}
                className="rounded-none border-0"
            >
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
            </FileRow>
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
