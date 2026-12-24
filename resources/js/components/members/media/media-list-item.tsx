import { Download, Trash2 } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { formatBytes } from './helpers';
import type { MediaItemProps } from './types';

export function MediaListItem({
    file,
    onOpen,
    onDelete,
    canDelete,
    deleting,
}: MediaItemProps) {
    const { t } = useTranslation();

    return (
        <div className="group flex items-center gap-3 rounded-lg border bg-card px-3 py-2 transition-colors hover:bg-muted/40">
            <div
                className="size-12 shrink-0 cursor-zoom-in overflow-hidden rounded-md border bg-muted"
                onClick={onOpen}
            >
                <img
                    src={file.url}
                    alt={file.caption ?? file.original_name}
                    className="size-full object-cover"
                />
            </div>

            <div className="min-w-0 flex-1">
                <p className="truncate text-sm leading-tight font-medium">
                    {file.caption ?? file.original_name}
                </p>
                <p className="text-xs text-muted-foreground">
                    {formatBytes(file.size_bytes)} ·{' '}
                    {formatDate(file.created_at)}
                </p>
            </div>

            <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <a
                    href={file.url}
                    download={file.original_name}
                    className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted"
                    title={t('Download')}
                >
                    <Download className="size-4 text-muted-foreground" />
                </a>
                {canDelete && (
                    <button
                        type="button"
                        disabled={deleting}
                        onClick={onDelete}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-destructive hover:bg-destructive/10"
                        title={t('Delete')}
                    >
                        <Trash2 className="size-4" />
                    </button>
                )}
            </div>
        </div>
    );
}
