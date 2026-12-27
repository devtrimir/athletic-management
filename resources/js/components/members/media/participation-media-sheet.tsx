import { Camera, Images } from 'lucide-react';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { useTranslation } from '@/hooks/use-translation';
import { Lightbox } from './media-lightbox';
import { ParticipationGallery } from './participation-gallery';
import { PhotoUploader } from './photo-uploader';
import { useParticipationMedia } from './use-participation-media';

export function ParticipationMediaSheet({
    participationId,
    memberName,
    open,
    onOpenChange,
    canUpload,
    canDelete,
}: {
    participationId: number;
    memberName: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    canUpload: boolean;
    canDelete: boolean;
}) {
    const { t } = useTranslation();
    const {
        media,
        addFiles,
        deletingId,
        deleteFile,
        lightboxIndex,
        setLightboxIndex,
    } = useParticipationMedia(participationId, open);
    const TitleIcon = canUpload ? Camera : Images;

    return (
        <>
            <Sheet open={open} onOpenChange={onOpenChange}>
                <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
                    <SheetHeader>
                        <SheetTitle className="flex items-center gap-2">
                            <TitleIcon className="size-4" />
                            {t('Photos')}
                        </SheetTitle>
                        <SheetDescription>{memberName}</SheetDescription>
                    </SheetHeader>

                    <div className="space-y-6 px-4 pb-4">
                        {canUpload && (
                            <PhotoUploader
                                participationId={participationId}
                                onUploaded={addFiles}
                            />
                        )}
                        <ParticipationGallery
                            media={media}
                            canDelete={canDelete}
                            deletingId={deletingId}
                            onOpen={setLightboxIndex}
                            onDelete={(fileId) => void deleteFile(fileId)}
                        />
                    </div>
                </SheetContent>
            </Sheet>

            {lightboxIndex !== null && (
                <Lightbox
                    files={media ?? []}
                    index={lightboxIndex}
                    onClose={() => setLightboxIndex(null)}
                />
            )}
        </>
    );
}
