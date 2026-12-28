import { useState } from 'react';
import { DropArea } from '@/components/shared/file-upload/drop-area';
import { FILE_RULES } from '@/components/shared/file-upload/file-rules';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { toast } from '@/lib/toast';
import { UploadQueue } from './upload-queue';
import { usePhotoUploads } from './use-photo-uploads';

/** Uploads photos that belong to no tournament. One tag describes the whole batch. */
export function UploadPhotosDialog({
    uploadUrl,
    hasTournamentPhotos,
    knownTags,
    onClose,
    onUploaded,
}: {
    uploadUrl: string;
    hasTournamentPhotos: boolean;
    knownTags: string[];
    onClose: () => void;
    onUploaded: () => void;
}) {
    const { t } = useTranslation();
    const [tag, setTag] = useState('');
    const { items, addFiles, removeItem, uploadItems } =
        usePhotoUploads(uploadUrl);
    const uploading = items.some((item) => item.status === 'uploading');
    const toUpload = items.filter(
        (item) => item.status === 'waiting' || item.status === 'error',
    );

    async function handleUpload(): Promise<void> {
        const saved = await uploadItems(toUpload, { tag: tag.trim() });

        if (saved.length > 0) {
            onUploaded();
            toast.success(`${t('Photos uploaded')}: ${saved.length}`);
        }

        // Failed photos stay in the list with their reason, ready to try again.
        if (saved.length === toUpload.length) {
            onClose();
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !uploading && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('Upload photos')}</DialogTitle>
                    <DialogDescription>
                        {hasTournamentPhotos
                            ? t(
                                  'For photos that are not from a tournament. The tag tells others what they show.',
                              )
                            : t('The tag tells others what the photos show.')}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-2">
                    <Label htmlFor="photo-tag">{t('Tag')} *</Label>
                    <Input
                        id="photo-tag"
                        list="photo-tag-options"
                        value={tag}
                        maxLength={50}
                        disabled={uploading}
                        placeholder={t('e.g. Training camp, Award ceremony')}
                        onChange={(event) => setTag(event.target.value)}
                    />
                    <datalist id="photo-tag-options">
                        {knownTags.map((knownTag) => (
                            <option key={knownTag} value={knownTag} />
                        ))}
                    </datalist>
                </div>

                <DropArea
                    title={t('Choose photos or drop them here')}
                    rule={FILE_RULES.photo}
                    variant="area"
                    multiple
                    disabled={uploading}
                    onFiles={addFiles}
                />
                <UploadQueue items={items} onRemove={removeItem} />

                <DialogFooter className="items-center">
                    {toUpload.length > 0 && !tag.trim() && (
                        <p className="text-xs text-muted-foreground sm:mr-auto">
                            {t('Add a tag to upload.')}
                        </p>
                    )}
                    <Button
                        variant="outline"
                        disabled={uploading}
                        onClick={onClose}
                    >
                        {t('Cancel')}
                    </Button>
                    <Button
                        disabled={
                            uploading || !tag.trim() || toUpload.length === 0
                        }
                        onClick={() => void handleUpload()}
                    >
                        {uploading ? t('Uploading…') : t('Upload')}
                        {toUpload.length > 0 && ` (${toUpload.length})`}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
