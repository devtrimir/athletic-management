import { Download, Trash2 } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { MediaImage } from './media-image';
import type { MediaItemProps } from './types';

export function MediaGridItem({
    file,
    large,
    selected,
    onToggle,
    onOpen,
    onDelete,
    canDelete,
}: MediaItemProps & { large: boolean }) {
    const { t } = useTranslation();

    return (
        <div
            className={cn(
                'group relative overflow-hidden rounded-lg border bg-muted',
                large ? 'aspect-video' : 'aspect-square',
                selected && 'ring-2 ring-primary ring-offset-2',
            )}
        >
            <button
                type="button"
                onClick={onOpen}
                className="block size-full cursor-zoom-in"
            >
                <MediaImage
                    file={file}
                    className="size-full object-cover transition-transform group-hover:scale-105"
                />
            </button>

            {file.caption && (
                <p className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-2 pt-4 pb-2 text-[10px] leading-tight text-white">
                    {file.caption}
                </p>
            )}

            <Checkbox
                checked={selected}
                onCheckedChange={onToggle}
                aria-label={`${t('Select')} ${file.original_name}`}
                className="absolute top-2 left-2 size-5 bg-background/90"
            />

            <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                <a
                    href={file.download_url}
                    className="flex size-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                    title={t('Download')}
                >
                    <Download className="size-3" />
                </a>
                {canDelete && (
                    <button
                        type="button"
                        onClick={onDelete}
                        className="flex size-6 items-center justify-center rounded-full bg-destructive/80 text-white hover:bg-destructive"
                        title={t('Delete')}
                    >
                        <Trash2 className="size-3" />
                    </button>
                )}
            </div>
        </div>
    );
}
