import { Camera, Trash2 } from 'lucide-react';
import { FileButton } from '@/components/shared/file-upload/file-button';
import { FILE_RULES } from '@/components/shared/file-upload/file-rules';
import { InstantPhotoDialogs } from '@/components/shared/file-upload/instant-photo-dialogs';
import { UploadProgress } from '@/components/shared/file-upload/upload-progress';
import { useInstantPhoto } from '@/components/shared/file-upload/use-instant-photo';
import type { PhotoActions } from '@/components/shared/file-upload/use-instant-photo';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

/** Buttons to upload, replace and remove the photo of a profile. */
export function ProfilePhotoActions({
    uploadUrl,
    removeUrl,
    removeQuestion,
    hasPhoto,
}: PhotoActions & { hasPhoto: boolean }) {
    const { t } = useTranslation();
    const { progress, choose, askToRemove, dialogs } = useInstantPhoto({
        uploadUrl,
        removeUrl,
        hasPhoto,
    });
    const isSending = progress !== null;

    return (
        <div className="grid gap-2">
            <div className="flex flex-wrap gap-2">
                <FileButton
                    rule={FILE_RULES.profilePhoto}
                    disabled={isSending}
                    onFiles={choose}
                >
                    <Camera />
                    {t('Upload photo')}
                </FileButton>
                {hasPhoto && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isSending}
                        onClick={askToRemove}
                    >
                        <Trash2 />
                        {t('Remove photo')}
                    </Button>
                )}
            </div>
            <UploadProgress progress={progress} />

            <InstantPhotoDialogs
                dialogs={dialogs}
                removeQuestion={removeQuestion}
            />
        </div>
    );
}
