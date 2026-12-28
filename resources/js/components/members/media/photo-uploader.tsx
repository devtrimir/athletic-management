import { store } from '@/actions/App/Http/Controllers/MediaFileController';
import { DropArea } from '@/components/shared/file-upload/drop-area';
import { FILE_RULES } from '@/components/shared/file-upload/file-rules';
import { useTranslation } from '@/hooks/use-translation';
import type { MediaFile } from './types';
import { UploadQueue } from './upload-queue';
import { usePhotoUploads } from './use-photo-uploads';

/** Uploads photos of a participation as soon as they are picked: they need no tag. */
export function PhotoUploader({
    participationId,
    onUploaded,
}: {
    participationId: number;
    onUploaded: (files: MediaFile[]) => void;
}) {
    const { t } = useTranslation();
    const { items, addFiles, removeItem, uploadItems } = usePhotoUploads(
        store.url(participationId),
    );

    async function handleFiles(files: File[]): Promise<void> {
        onUploaded(await uploadItems(addFiles(files)));
    }

    return (
        <div className="space-y-3">
            <DropArea
                title={t('Choose photos or drop them here')}
                rule={FILE_RULES.photo}
                variant="area"
                multiple
                onFiles={(files) => void handleFiles(files)}
            />
            <UploadQueue items={items} onRemove={removeItem} />
        </div>
    );
}
