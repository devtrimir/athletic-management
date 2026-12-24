import { Camera, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { MediaFile, MediaItemProps } from './types';

function GalleryPhoto({
    file,
    onOpen,
    onDelete,
    canDelete,
    deleting,
}: MediaItemProps) {
    return (
        <div className="group relative aspect-square overflow-hidden rounded-lg border bg-muted">
            <img
                src={file.url}
                alt={file.caption ?? file.original_name}
                className="size-full cursor-pointer object-cover transition-opacity group-hover:opacity-80"
                onClick={onOpen}
            />
            {canDelete && (
                <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-1 right-1 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                    disabled={deleting}
                    onClick={onDelete}
                >
                    <Trash2 className="size-3" />
                </Button>
            )}
            {file.caption && (
                <div className="absolute inset-x-0 bottom-0 bg-black/60 px-2 py-1">
                    <p className="truncate text-[10px] text-white">
                        {file.caption}
                    </p>
                </div>
            )}
        </div>
    );
}

export function ParticipationGallery({
    media,
    canDelete,
    deletingId,
    onOpen,
    onDelete,
}: {
    media: MediaFile[] | null;
    canDelete: boolean;
    deletingId: number | null;
    onOpen: (index: number) => void;
    onDelete: (fileId: number) => void;
}) {
    const { t } = useTranslation();

    if (media === null) {
        return (
            <div className="flex items-center justify-center py-10">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (media.length === 0) {
        return (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
                <Camera className="size-10 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">
                    {t('No photos yet.')}
                </p>
            </div>
        );
    }

    return (
        <>
            <p className="text-xs text-muted-foreground">
                {media.length} {t('photos')}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {media.map((file, index) => (
                    <GalleryPhoto
                        key={file.id}
                        file={file}
                        onOpen={() => onOpen(index)}
                        onDelete={() => onDelete(file.id)}
                        canDelete={canDelete}
                        deleting={deletingId === file.id}
                    />
                ))}
            </div>
        </>
    );
}
