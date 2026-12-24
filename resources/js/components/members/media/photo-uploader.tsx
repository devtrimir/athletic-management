import { Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import type { MediaFile } from './types';
import { UploadQueueItem } from './upload-queue-item';
import { PHOTO_TYPES, usePhotoUploads } from './use-photo-uploads';

export function PhotoUploader({
    participationId,
    onUploaded,
}: {
    participationId: number;
    onUploaded: (file: MediaFile) => void;
}) {
    const { t } = useTranslation();
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragOver, setDragOver] = useState(false);
    const { items, addFiles, removeItem } = usePhotoUploads(
        participationId,
        onUploaded,
    );

    function handleFiles(files: FileList | null): void {
        addFiles(Array.from(files ?? []));

        // Cleared so that picking the same file again still fires a change.
        if (files && inputRef.current) {
            inputRef.current.value = '';
        }
    }

    return (
        <div className="space-y-3">
            <div
                role="button"
                tabIndex={0}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) =>
                    e.key === 'Enter' && inputRef.current?.click()
                }
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    handleFiles(e.dataTransfer.files);
                }}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed py-5 transition-colors select-none ${
                    dragOver
                        ? 'border-primary bg-primary/5'
                        : 'border-input hover:border-muted-foreground/50 hover:bg-muted/30'
                }`}
            >
                <Plus className="size-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                    {t('Add photos')}
                </span>
                <span className="text-xs text-muted-foreground/60">
                    — {t('JPEG, PNG, WebP — max 10 MB')}
                </span>
            </div>

            <input
                ref={inputRef}
                type="file"
                accept={PHOTO_TYPES.join(',')}
                multiple
                className="sr-only"
                onChange={(e) => handleFiles(e.target.files)}
            />

            {items.length > 0 && (
                <div className="space-y-2">
                    {items.map((item) => (
                        <UploadQueueItem
                            key={item.localId}
                            item={item}
                            onDismiss={() => removeItem(item.localId)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
