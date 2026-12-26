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
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border bg-muted">
            <PhotoField
                name={coach.full_name}
                photoPath={coach.photo_path}
                uploadUrl={store.url(coach)}
                removeUrl={destroy.url(coach)}
                className="size-full"
                emptyClassName="size-full bg-primary/10 text-primary hover:bg-primary/20"
            >
                <UserRound className="h-7 w-7" />
                <span className="sr-only">{t('Upload photo')}</span>
            </PhotoField>
        </div>
    );
}
