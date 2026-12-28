import type { ReactNode } from 'react';
import { InstantPhotoDialogs } from '@/components/shared/file-upload/instant-photo-dialogs';
import { PhotoTile } from '@/components/shared/file-upload/photo-tile';
import { useInstantPhoto } from '@/components/shared/file-upload/use-instant-photo';
import type { PhotoActions } from '@/components/shared/file-upload/use-instant-photo';

/** Small photo on an edit page. Uploads or removes it straight away, apart from the form. */
export function PhotoField({
    name,
    photoPath,
    uploadUrl,
    removeUrl,
    removeQuestion,
    className,
    children,
}: PhotoActions & {
    name: string;
    photoPath: string | null;
    className: string;
    /** Shown while there is no photo. */
    children: ReactNode;
}) {
    const { progress, choose, askToRemove, dialogs } = useInstantPhoto({
        uploadUrl,
        removeUrl,
        hasPhoto: photoPath !== null,
    });

    return (
        <>
            <PhotoTile
                name={name}
                photoUrl={photoPath && `/storage/${photoPath}`}
                progress={progress}
                className={className}
                onFiles={choose}
                onRemove={askToRemove}
            >
                {children}
            </PhotoTile>
            <InstantPhotoDialogs
                dialogs={dialogs}
                removeQuestion={removeQuestion}
            />
        </>
    );
}
