import { UserRound } from 'lucide-react';
import {
    destroy,
    store,
} from '@/actions/App/Http/Controllers/CoachPhotoController';
import { PhotoField } from '@/components/shared/photo-field';
import { useTranslation } from '@/hooks/use-translation';
import type { EditableCoach } from './types';

export function CoachPhotoField({ coach }: { coach: EditableCoach }) {
    const { t } = useTranslation();

    return (
        <PhotoField
            name={coach.full_name}
            photoPath={coach.photo_path}
            uploadUrl={store.url(coach)}
            removeUrl={destroy.url(coach)}
            removeQuestion={t(
                "Are you sure you want to remove this coach's photo?",
            )}
            className="size-14 rounded-lg"
        >
            <UserRound className="size-7" />
        </PhotoField>
    );
}
