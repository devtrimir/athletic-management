import { Camera, UserRound } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import InputError from '@/components/input-error';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { ExternalCoachFormState } from './use-external-coach-form';

/** The photo is uploaded or removed together with the form. */
export function PhotoField({
    form: { errors, setData },
    savedPath,
}: {
    form: ExternalCoachFormState;
    savedPath: string | null;
}) {
    const { t } = useTranslation();
    const fileInput = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState(
        savedPath ? `/storage/${savedPath}` : null,
    );

    function choosePhoto(event: ChangeEvent<HTMLInputElement>): void {
        const photo = event.target.files?.[0];

        if (!photo) {
            return;
        }

        setPreview(URL.createObjectURL(photo));
        setData((data) => ({ ...data, photo, remove_photo: false }));
    }

    function removePhoto(): void {
        setPreview(null);
        setData((data) => ({ ...data, photo: null, remove_photo: true }));

        // Otherwise choosing the same file again would not count as a change.
        if (fileInput.current) {
            fileInput.current.value = '';
        }
    }

    return (
        <div className="flex items-center gap-4">
            <Avatar className="size-20 border">
                {preview && (
                    <AvatarImage
                        src={preview}
                        alt=""
                        className="object-cover"
                    />
                )}
                <AvatarFallback>
                    <UserRound className="size-8 text-muted-foreground/60" />
                </AvatarFallback>
            </Avatar>
            <div className="relative grid gap-1.5">
                <div className="flex flex-wrap gap-2">
                    <Button asChild type="button" variant="outline" size="sm">
                        <label htmlFor="photo" className="cursor-pointer">
                            <Camera className="size-4" />
                            {t('Upload photo')}
                        </label>
                    </Button>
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
                    {t('JPG, PNG or WebP, up to 2 MB.')}
                </p>
                <input
                    ref={fileInput}
                    id="photo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={choosePhoto}
                />
                <InputError message={errors.photo} />
            </div>
        </div>
    );
}
