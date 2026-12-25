import { router } from '@inertiajs/react';
import { Camera, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { ProfilePhotoLightbox } from '@/components/shared/profile-photo-lightbox';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

type Props = {
    name: string;
    photoPath: string | null;
    uploadUrl: string;
    removeUrl: string;
    /** Question shown before the photo is removed. */
    removeQuestion: string;
    /** Question shown before a new photo replaces the current one; without it the new photo is saved at once. */
    replaceQuestion?: string;
    badges: ReactNode;
    caption: string;
};

/** Photo, badges and caption of a profile, with upload, remove and full-screen view. */
export function ProfilePhotoCard({
    name,
    photoPath,
    uploadUrl,
    removeUrl,
    removeQuestion,
    replaceQuestion,
    badges,
    caption,
}: Props) {
    const { t } = useTranslation();
    const [removeOpen, setRemoveOpen] = useState(false);
    const [replacement, setReplacement] = useState<File | null>(null);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const photoInputRef = useRef<HTMLInputElement | null>(null);
    const photoUrl = photoPath ? `/storage/${photoPath}` : null;

    function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        // Lets the user pick the same file again.
        event.target.value = '';

        if (!file) {
            return;
        }

        if (photoUrl && replaceQuestion) {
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
        <div className="rounded-xl border bg-card p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                        {photoUrl ? (
                            <button
                                type="button"
                                className="h-full w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={() => setLightboxOpen(true)}
                                aria-label={`View photo of ${name}`}
                            >
                                <img
                                    src={photoUrl}
                                    alt={name}
                                    className="h-full w-full object-cover transition-opacity hover:opacity-90"
                                />
                            </button>
                        ) : (
                            <Camera className="h-7 w-7 text-muted-foreground" />
                        )}
                    </div>
                    <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">{badges}</div>
                        <p className="text-sm text-muted-foreground">
                            {caption}
                        </p>
                    </div>
                </div>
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
                    {photoUrl ? (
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
                description={replaceQuestion}
                confirmLabel={t('Update')}
                onConfirm={replacePhoto}
            />

            {photoUrl && (
                <ProfilePhotoLightbox
                    src={photoUrl}
                    alt={name}
                    open={lightboxOpen}
                    onClose={() => setLightboxOpen(false)}
                />
            )}
        </div>
    );
}
