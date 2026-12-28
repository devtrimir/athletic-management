import {
    destroy as destroyInchargePhoto,
    store as storeInchargePhoto,
} from '@/actions/App/Http/Controllers/InchargePhotoController';
import { ProfilePhotoCard } from '@/components/shared/profile-photo-card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { statusLabel } from '@/lib/service-status';
import type { Incharge } from './types';

export function InchargeIdentityCard({ incharge }: { incharge: Incharge }) {
    const { t } = useTranslation();

    return (
        <ProfilePhotoCard
            name={incharge.full_name}
            photoPath={incharge.photo_path}
            photoActions={{
                uploadUrl: storeInchargePhoto.url(incharge),
                removeUrl: destroyInchargePhoto.url(incharge),
                removeQuestion: t('Do you want to remove the incharge photo?'),
            }}
            caption={`${t('PNO')}: ${incharge.pno}`}
            badges={
                <Badge
                    variant={
                        incharge.status === 'ACTIVE' ? 'default' : 'outline'
                    }
                >
                    {statusLabel(incharge.status, t)}
                </Badge>
            }
        />
    );
}
