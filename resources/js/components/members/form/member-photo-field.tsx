import { router } from '@inertiajs/react';
import {
    destroy as destroyMemberPhoto,
    store as storeMemberPhoto,
} from '@/actions/App/Http/Controllers/MemberPhotoController';
import { useTranslation } from '@/hooks/use-translation';
import type { EditableMember } from './types';

/** Uploads or removes the photo straight away, apart from the rest of the form. */
export function MemberPhotoField({ member }: { member: EditableMember }) {
    const { t } = useTranslation();

    function uploadPhoto(event: React.ChangeEvent<HTMLInputElement>): void {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        const photoData = new FormData();

        photoData.append('photo', file);
        router.post(storeMemberPhoto.url(member), photoData);
    }

    if (member.photo_path) {
        return (
            <div className="group relative size-20 overflow-hidden rounded-xl border bg-muted">
                <img
                    src={`/storage/${member.photo_path}`}
                    alt={member.full_name}
                    className="size-full object-cover"
                />
                <button
                    type="button"
                    className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100"
                    onClick={() =>
                        router.delete(destroyMemberPhoto.url(member))
                    }
                >
                    {t('Remove photo')}
                </button>
            </div>
        );
    }

    return (
        <label className="flex size-20 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted transition-colors hover:bg-muted/80">
            <span className="px-1 text-center text-xs leading-tight text-muted-foreground">
                {t('Upload photo')}
            </span>
            <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={uploadPhoto}
            />
        </label>
    );
}
