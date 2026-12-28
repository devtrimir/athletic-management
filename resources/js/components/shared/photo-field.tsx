import { router } from '@inertiajs/react';
import type { ChangeEvent, ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

/** Small photo on an edit page. Uploads or removes it straight away, apart from the form. */
export function PhotoField({
    name,
    photoPath,
    uploadUrl,
    removeUrl,
    className,
    emptyClassName,
    children,
}: {
    name: string;
    photoPath: string | null;
    uploadUrl: string;
    removeUrl: string;
    className: string;
    emptyClassName: string;
    /** Shown while there is no photo. */
    children: ReactNode;
}) {
    const { t } = useTranslation();

    function uploadPhoto(event: ChangeEvent<HTMLInputElement>): void {
        const photo = event.target.files?.[0];

        if (photo) {
            router.post(uploadUrl, { photo }, { preserveScroll: true });
        }
    }

    if (photoPath) {
        return (
            <div className={cn('group relative overflow-hidden', className)}>
                <img
                    src={`/storage/${photoPath}`}
                    alt={name}
                    className="size-full object-cover"
                />
                <button
                    type="button"
                    className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100"
                    onClick={() => router.delete(removeUrl)}
                >
                    {t('Remove photo')}
                </button>
            </div>
        );
    }

    return (
        <label
            className={cn(
                'flex cursor-pointer flex-col items-center justify-center transition-colors',
                emptyClassName,
            )}
        >
            {children}
            <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={uploadPhoto}
            />
        </label>
    );
}
