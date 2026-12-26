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
            className="size-20 rounded-xl border bg-muted"
            emptyClassName="size-20 rounded-xl border-2 border-dashed bg-muted hover:bg-muted/80"
        >
            <span className="px-1 text-center text-xs leading-tight text-muted-foreground">
                {t('Upload photo')}
            </span>
        </PhotoField>
    );
}
