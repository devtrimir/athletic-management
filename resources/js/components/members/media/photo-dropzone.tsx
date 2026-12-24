import { ImagePlus } from 'lucide-react';
import { useState } from 'react';
import type { DragEvent } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { PHOTO_TYPES } from './use-photo-uploads';

/** Pick or drop any number of photos. */
export function PhotoDropzone({
    onFiles,
}: {
    onFiles: (files: File[]) => void;
}) {
    const { t } = useTranslation();
    const [dragOver, setDragOver] = useState(false);

    function handleDrop(event: DragEvent): void {
        event.preventDefault();
        setDragOver(false);
        onFiles(Array.from(event.dataTransfer.files));
    }

    return (
        <label
            onDragOver={(event) => {
                event.preventDefault();
                setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={cn(
                'flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors focus-within:border-primary',
                dragOver
                    ? 'border-primary bg-primary/5'
                    : 'border-input hover:border-muted-foreground/50 hover:bg-muted/30',
            )}
        >
            <ImagePlus className="size-6 text-muted-foreground" />
            <span className="text-sm font-medium">
                {t('Choose photos or drop them here')}
            </span>
            <span className="text-xs text-muted-foreground">
                {t('JPEG, PNG, WebP — max 10 MB')}
            </span>
            <input
                type="file"
                accept={PHOTO_TYPES.join(',')}
                multiple
                className="sr-only"
                onChange={(event) => {
                    onFiles(Array.from(event.target.files ?? []));
                    // Cleared so that picking the same file again still fires a change.
                    event.target.value = '';
                }}
            />
        </label>
    );
}
