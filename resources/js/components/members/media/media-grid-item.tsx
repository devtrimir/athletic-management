import { Download, Trash2 } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import type { MediaItemProps } from './types';

export function MediaGridItem({
    file,
    large,
    onOpen,
    onDelete,
    canDelete,
    deleting,
}: MediaItemProps & { large: boolean }) {
    const { t } = useTranslation();

    return (
        <div
            className={`group relative overflow-hidden rounded-lg border bg-muted ${large ? 'aspect-video' : 'aspect-square'}`}
        >
            <img
                src={file.url}
                alt={file.caption ?? file.original_name}
                className="size-full cursor-zoom-in object-cover transition-transform group-hover:scale-105"
                onClick={onOpen}
            />

            {/* Caption overlay */}
            {file.caption && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 pt-4 pb-2">
                    <p className="truncate text-[10px] leading-tight text-white">
                        {file.caption}
                    </p>
                </div>
            )}

            {/* Action overlay */}
            <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <a
                    href={file.url}
                    download={file.original_name}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                    onClick={(e) => e.stopPropagation()}
                    title={t('Download')}
                >
                    <Download className="size-3" />
                </a>
                {canDelete && (
                    <button
                        type="button"
                        disabled={deleting}
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete();
                        }}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-destructive/80 text-white hover:bg-destructive"
                        title={t('Delete')}
                    >
                        <Trash2 className="size-3" />
                    </button>
                )}
            </div>
        </div>
    );
}
