import { Camera } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import type { PhotoActions } from '@/components/shared/file-upload/use-instant-photo';
import { ProfilePhotoActions } from '@/components/shared/profile-photo-actions';
import { ProfilePhotoLightbox } from '@/components/shared/profile-photo-lightbox';
import { useTranslation } from '@/hooks/use-translation';

type Props = {
    name: string;
    photoPath: string | null;
    /** Left out where the photo can only be changed in the edit form. */
    photoActions?: PhotoActions;
    badges: ReactNode;
    caption: string;
};

/** Photo, badges and caption of a profile, with a full-screen view. */
export function ProfilePhotoCard({
    name,
    photoPath,
    photoActions,
    badges,
    caption,
}: Props) {
    const { t } = useTranslation();
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const photoUrl = photoPath ? `/storage/${photoPath}` : null;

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
                                aria-label={t('View photo of :name').replace(
                                    ':name',
                                    name,
                                )}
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
                {photoActions && (
                    <ProfilePhotoActions
                        {...photoActions}
                        hasPhoto={photoUrl !== null}
                    />
                )}
            </div>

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
