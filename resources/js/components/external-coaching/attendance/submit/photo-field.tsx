import { Camera, CheckCircle2 } from 'lucide-react';
import { useRef, useState } from 'react';
import InputError from '@/components/input-error';
import { FileRow } from '@/components/shared/file-upload/file-row';
import {
    FILE_RULES,
    fileProblem,
} from '@/components/shared/file-upload/file-rules';
import type { Progress } from '@/components/shared/file-upload/upload-progress';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { CameraDialog } from './camera-dialog';
import { ProofBox } from './proof-box';

export function PhotoField({
    photo,
    onChange,
    required,
    progress,
    error,
}: {
    photo: File | null;
    onChange: (photo: File | null) => void;
    required: boolean;
    progress: Progress;
    error?: string;
}) {
    const { t } = useTranslation();
    const inputRef = useRef<HTMLInputElement>(null);
    const [cameraOpen, setCameraOpen] = useState(false);

    /** The form sends the file of the input, so the camera photo goes in there. */
    function acceptCameraPhoto(captured: File) {
        const transfer = new DataTransfer();
        transfer.items.add(captured);

        if (inputRef.current) {
            inputRef.current.files = transfer.files;
        }

        onChange(captured);
        setCameraOpen(false);
    }

    return (
        <ProofBox>
            {/* No htmlFor: a click would open the file chooser instead of the camera. */}
            <Label id="submitted_photo_label">{t('Proof photo')}</Label>
            <Button
                type="button"
                variant="outline"
                onClick={() => setCameraOpen(true)}
                className="min-w-0 px-2 whitespace-normal"
            >
                <Camera className="size-4" />
                {t('Camera')}
            </Button>

            <input
                ref={inputRef}
                aria-labelledby="submitted_photo_label"
                name="submitted_photo"
                type="file"
                accept="image/*"
                capture="environment"
                required={required}
                className="sr-only"
                onChange={(event) => onChange(event.target.files?.[0] ?? null)}
            />
            <SelectedPhoto photo={photo} progress={progress} />
            <InputError message={error} />

            <CameraDialog
                open={cameraOpen}
                onClose={() => setCameraOpen(false)}
                onCapture={acceptCameraPhoto}
            />
        </ProofBox>
    );
}

function SelectedPhoto({
    photo,
    progress,
}: {
    photo: File | null;
    progress: Progress;
}) {
    const { t } = useTranslation();

    if (!photo) {
        return (
            <p className="rounded-lg border border-dashed px-3 py-4 text-center text-sm text-muted-foreground">
                {t('No photo selected')}
            </p>
        );
    }

    const problem = fileProblem(photo, FILE_RULES.photo, t);

    return (
        <>
            <FileRow
                file={photo}
                progress={progress}
                error={problem ?? undefined}
            >
                {!problem && (
                    <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                )}
            </FileRow>
            {!problem && !progress && (
                <p className="text-xs text-emerald-700 dark:text-emerald-400">
                    {t('Photo looks valid and ready to upload.')}
                </p>
            )}
        </>
    );
}
