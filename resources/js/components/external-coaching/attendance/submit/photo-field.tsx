import { Camera, CheckCircle2 } from 'lucide-react';
import { useRef, useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { fileSizeLabel } from '@/lib/utils';
import { CameraDialog } from './camera-dialog';
import { photoProblem } from './photo-problem';
import { ProofBox } from './proof-box';

export function PhotoField({
    photo,
    onChange,
    required,
    uploadPercentage,
    error,
}: {
    photo: File | null;
    onChange: (photo: File | null) => void;
    required: boolean;
    /** Set while the form is being sent. */
    uploadPercentage?: number;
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
            <SelectedPhoto photo={photo} />

            {uploadPercentage !== undefined && (
                <UploadProgress percentage={uploadPercentage} />
            )}

            <InputError message={error} />

            <CameraDialog
                open={cameraOpen}
                onClose={() => setCameraOpen(false)}
                onCapture={acceptCameraPhoto}
            />
        </ProofBox>
    );
}

function SelectedPhoto({ photo }: { photo: File | null }) {
    const { t } = useTranslation();
    const problem = photo ? photoProblem(photo) : 'No photo selected';

    return (
        <div className="rounded-md border bg-card px-3 py-2 text-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="text-[11px] font-medium text-muted-foreground">
                        {t('Selected photo')}
                    </div>
                    <div className="mt-1 truncate font-medium">
                        {photo?.name || t('No photo selected')}
                    </div>
                    {photo && (
                        <div className="mt-0.5 text-xs text-muted-foreground">
                            {fileSizeLabel(photo.size)}
                        </div>
                    )}
                    {!problem && (
                        <div className="mt-0.5 text-xs text-muted-foreground">
                            {t('Captured from camera')}
                        </div>
                    )}
                </div>
                {!problem && (
                    <CheckCircle2 className="mt-1 size-4 shrink-0 text-emerald-600" />
                )}
            </div>
            {problem ? (
                <p className="mt-2 text-xs text-muted-foreground">
                    {t(problem)}
                </p>
            ) : (
                <p className="mt-2 text-xs text-emerald-700">
                    {t('Photo looks valid and ready to upload.')}
                </p>
            )}
        </div>
    );
}

function UploadProgress({ percentage }: { percentage: number }) {
    const { t } = useTranslation();

    return (
        <div className="grid gap-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{t('Uploading photo')}</span>
                <span>{percentage}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}
