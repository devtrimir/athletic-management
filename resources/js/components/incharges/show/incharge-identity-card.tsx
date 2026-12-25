import {
    destroy as destroyInchargePhoto,
    store as storeInchargePhoto,
} from '@/actions/App/Http/Controllers/InchargePhotoController';
import { ProfilePhotoCard } from '@/components/shared/profile-photo-card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { rankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import type { Incharge } from './types';

export function InchargeIdentityCard({
    incharge,
    ranks,
}: {
    incharge: Incharge;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();

    return (
        <ProfilePhotoCard
            name={incharge.full_name}
            photoPath={incharge.photo_path}
            uploadUrl={storeInchargePhoto.url(incharge)}
            removeUrl={destroyInchargePhoto.url(incharge)}
            removeQuestion={t('Do you want to remove the incharge photo?')}
            replaceQuestion={t(
                'Do you want to replace the current incharge photo?',
            )}
            caption={rankLabel(incharge.rank, ranks)}
            badges={
                <Badge variant={incharge.is_active ? 'default' : 'outline'}>
                    {incharge.is_active ? t('Active') : t('Inactive')}
                </Badge>
            }
        />
    );
}
