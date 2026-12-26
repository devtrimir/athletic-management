import { Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { useCamera } from './use-camera';

type CameraProps = {
    onClose: () => void;
    onCapture: (photo: File) => void;
};

export function CameraDialog({
    open,
    ...camera
}: CameraProps & { open: boolean }) {
    const { t } = useTranslation();

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => !isOpen && camera.onClose()}
        >
            <DialogContent className="!top-[50%] !right-3 !bottom-auto !left-3 !h-[76dvh] !max-h-[620px] !w-auto !max-w-none !translate-x-0 !translate-y-[-50%] !gap-3 overflow-x-hidden !p-3 sm:!top-[50%] sm:!right-auto sm:!bottom-auto sm:!left-[50%] sm:!h-auto sm:!max-h-[90dvh] sm:!w-full sm:!max-w-2xl sm:!translate-x-[-50%] sm:!translate-y-[-50%] sm:!p-4">
                <DialogHeader className="pr-9">
                    <DialogTitle>{t('Capture proof photo')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            'Use the connected camera to capture attendance proof.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                <CameraPreview {...camera} />
            </DialogContent>
        </Dialog>
    );
}

/** The camera is on only while this is shown, so it belongs inside the dialog. */
function CameraPreview({ onClose, onCapture }: CameraProps) {
    const { t } = useTranslation();
    const { isReady, status, capture, videoProps } = useCamera(onCapture);

    return (
        <>
            <div className="relative flex min-h-0 max-w-full flex-1 basis-0 items-center justify-center overflow-hidden rounded-lg border bg-black sm:mx-auto sm:aspect-[3/4] sm:w-full sm:max-w-md sm:flex-none sm:basis-auto">
                <video
                    {...videoProps}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                />
                {status && (
                    <div className="absolute inset-x-3 bottom-3 rounded-md bg-background/90 px-3 py-2 text-center text-sm text-muted-foreground shadow-sm backdrop-blur sm:hidden">
                        {t(status)}
                    </div>
                )}
            </div>

            {status && (
                <div className="hidden rounded-md border bg-muted px-3 py-2 text-sm text-muted-foreground sm:block">
                    {t(status)}
                </div>
            )}

            <DialogFooter>
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    className="h-10 sm:h-9"
                >
                    {t('Cancel')}
                </Button>
                <Button
                    type="button"
                    onClick={capture}
                    disabled={!isReady}
                    className="h-10 sm:h-9"
                >
                    <Camera className="size-4" />
                    {t('Use photo')}
                </Button>
            </DialogFooter>
        </>
    );
}
