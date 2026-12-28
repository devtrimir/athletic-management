import {
    destroy,
    store,
} from '@/actions/App/Http/Controllers/MemberPhotoController';
import { PhotoField } from '@/components/shared/photo-field';
import { useTranslation } from '@/hooks/use-translation';
import type { EditableMember } from './types';

export function MemberPhotoField({ member }: { member: EditableMember }) {
    const { t } = useTranslation();

    return (
        <PhotoField
            name={member.full_name}
            photoPath={member.photo_path}
            uploadUrl={store.url(member)}
            removeUrl={destroy.url(member)}
            removeQuestion={t(
                "Are you sure you want to remove this member's photo?",
            )}
            className="size-20 rounded-xl"
        >
            <span className="px-1 text-center text-xs leading-tight">
                {t('Upload photo')}
            </span>
        </PhotoField>
    );
}
