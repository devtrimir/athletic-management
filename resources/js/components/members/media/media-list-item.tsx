import { Download, Trash2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { fileSizeLabel } from '@/lib/utils';
import { MediaImage } from './media-image';
import type { MediaItemProps } from './types';

export function MediaListItem({
    file,
    selected,
    onToggle,
    onOpen,
    onDelete,
    canDelete,
}: MediaItemProps) {
    const { t } = useTranslation();
    const details = [
        fileSizeLabel(file.size_bytes),
        formatDate(file.created_at),
        file.uploaded_by?.name,
    ];

    return (
        <div className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2 transition-colors hover:bg-muted/40">
            <Checkbox
                checked={selected}
                onCheckedChange={onToggle}
                aria-label={`${t('Select')} ${file.original_name}`}
            />
            <button
                type="button"
                className="size-12 shrink-0 cursor-zoom-in overflow-hidden rounded-md border bg-muted"
                onClick={onOpen}
            >
                <MediaImage file={file} className="size-full object-cover" />
            </button>

            <div className="min-w-0 flex-1">
                <p className="truncate text-sm leading-tight font-medium">
                    {file.caption ?? file.original_name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                    {details.filter(Boolean).join(' · ')}
                </p>
            </div>

            <a
                href={file.download_url}
                className="flex size-8 shrink-0 items-center justify-center rounded-md hover:bg-muted"
                title={t('Download')}
            >
                <Download className="size-4 text-muted-foreground" />
            </a>
            {canDelete && (
                <button
                    type="button"
                    onClick={onDelete}
                    className="flex size-8 shrink-0 items-center justify-center rounded-md text-destructive hover:bg-destructive/10"
                    title={t('Delete')}
                >
                    <Trash2 className="size-4" />
                </button>
            )}
        </div>
    );
}
