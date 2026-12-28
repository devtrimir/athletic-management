import { usePage } from '@inertiajs/react';
import { Camera } from 'lucide-react';
import {
    destroy,
    store,
} from '@/actions/App/Http/Controllers/InchargePhotoController';
import { MemberPhotoPreview } from '@/components/members/member-photo-preview';
import { PhotoField } from '@/components/shared/photo-field';
import { useTranslation } from '@/hooks/use-translation';
import type { ListedIncharge } from './types';

/** The profile photo. While there is none, those who may edit can add it here. */
export function InchargePhoto({ incharge }: { incharge: ListedIncharge }) {
    const { t } = useTranslation();
    const canAddPhoto =
        usePage().props.auth.permissions.includes('incharges.update');

    if (incharge.photo_path || !canAddPhoto) {
        return (
            <MemberPhotoPreview
                photoPath={incharge.photo_path}
                name={incharge.full_name}
            />
        );
    }

    return (
        <PhotoField
            name={incharge.full_name}
            photoPath={null}
            uploadUrl={store.url(incharge)}
            removeUrl={destroy.url(incharge)}
            removeQuestion={t('Do you want to remove the incharge photo?')}
            className="size-8 rounded-full hover:border-primary hover:text-primary"
        >
            <Camera className="size-4" />
        </PhotoField>
    );
}
