import { Camera, UserRound } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { FileButton } from '@/components/shared/file-upload/file-button';
import {
    FILE_RULES,
    fileProblem,
    fileRuleLabel,
} from '@/components/shared/file-upload/file-rules';
import { PhotoTile } from '@/components/shared/file-upload/photo-tile';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { ExternalCoachFormState } from './use-external-coach-form';

/** The photo is uploaded or removed together with the form. */
export function PhotoField({
    form: { data, errors, progress, setData },
    savedPath,
}: {
    form: ExternalCoachFormState;
    savedPath: string | null;
}) {
    const { t } = useTranslation();
    const [problem, setProblem] = useState<string | null>(null);
    const [preview, setPreview] = useState(
        savedPath ? `/storage/${savedPath}` : null,
    );

    function choosePhoto([photo]: File[]): void {
        if (!photo) {
            return;
        }

        const photoProblem = fileProblem(photo, FILE_RULES.profilePhoto, t);
        setProblem(photoProblem);

        if (photoProblem) {
            return;
        }

        setPreview(URL.createObjectURL(photo));
        setData((current) => ({ ...current, photo, remove_photo: false }));
    }

    function removePhoto(): void {
        setProblem(null);
        setPreview(null);
        setData((current) => ({ ...current, photo: null, remove_photo: true }));
    }

    return (
        <div className="flex items-center gap-4">
            <PhotoTile
                name={data.name}
                photoUrl={preview}
                progress={data.photo ? progress : null}
                className="size-20 rounded-full"
                onFiles={choosePhoto}
            >
                <UserRound className="size-8" />
            </PhotoTile>
            <div className="grid gap-1.5">
                <div className="flex flex-wrap gap-2">
                    <FileButton
                        rule={FILE_RULES.profilePhoto}
                        onFiles={choosePhoto}
                    >
                        <Camera />
                        {t('Upload photo')}
                    </FileButton>
                    {preview && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={removePhoto}
                        >
                            {t('Remove photo')}
                        </Button>
                    )}
                </div>
                <p className="text-xs text-muted-foreground">
                    {fileRuleLabel(FILE_RULES.profilePhoto, t)}
                </p>
                <InputError message={problem ?? errors.photo} />
            </div>
        </div>
    );
}
