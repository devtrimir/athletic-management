import { router } from '@inertiajs/react';
import { Camera, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export type PhotoActions = {
    uploadUrl: string;
    removeUrl: string;
    /** Question shown before the photo is removed. */
    removeQuestion: string;
};

/** Buttons to upload, replace and remove the photo of a profile. */
export function ProfilePhotoActions({
    uploadUrl,
    removeUrl,
    removeQuestion,
    hasPhoto,
}: PhotoActions & { hasPhoto: boolean }) {
    const { t } = useTranslation();
    const [removeOpen, setRemoveOpen] = useState(false);
    const [replacement, setReplacement] = useState<File | null>(null);
    const photoInputRef = useRef<HTMLInputElement | null>(null);

    function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        // Lets the user pick the same file again.
        event.target.value = '';

        if (!file) {
            return;
        }

        if (hasPhoto) {
            setReplacement(file);

            return;
        }

        uploadPhoto(file);
    }

    function uploadPhoto(photo: File) {
        router.post(
            uploadUrl,
            { photo },
            { forceFormData: true, preserveScroll: true },
        );
    }

    function replacePhoto() {
        if (replacement) {
            uploadPhoto(replacement);
        }

        setReplacement(null);
    }

    function removePhoto() {
        router.delete(removeUrl, {
            preserveScroll: true,
            onSuccess: () => setRemoveOpen(false),
        });
    }

    return (
        <>
            <div className="flex flex-wrap gap-2">
                <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={selectPhoto}
                />
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => photoInputRef.current?.click()}
                >
                    <Camera className="mr-1.5 h-4 w-4" />
                    {t('Upload photo')}
                </Button>
                {hasPhoto ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setRemoveOpen(true)}
                    >
                        <Trash2 className="mr-1.5 h-4 w-4" />
                        {t('Remove photo')}
                    </Button>
                ) : null}
            </div>

            <ConfirmationDialog
                open={removeOpen}
                onOpenChange={setRemoveOpen}
                variant="destructive"
                title={t('Remove photo')}
                description={removeQuestion}
                confirmLabel={t('Remove')}
                onConfirm={removePhoto}
            />
            <ConfirmationDialog
                open={replacement !== null}
                onOpenChange={() => setReplacement(null)}
                title={t('Update photo')}
                description={t('Do you want to replace the current photo?')}
                confirmLabel={t('Update')}
                onConfirm={replacePhoto}
            />
        </>
    );
}
