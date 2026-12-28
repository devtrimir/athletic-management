import {
    destroy as destroyCoachPhoto,
    store as storeCoachPhoto,
} from '@/actions/App/Http/Controllers/CoachPhotoController';
import PlayerCoachBadge from '@/components/player-coach-badge';
import { ProfilePhotoCard } from '@/components/shared/profile-photo-card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { statusLabel } from '@/lib/service-status';
import type { Coach } from './types';

export function CoachIdentityCard({ coach }: { coach: Coach }) {
    const { t } = useTranslation();
    const isActiveInTeam = coach.team_activity_status === 'active';

    return (
        <ProfilePhotoCard
            name={coach.full_name}
            photoPath={coach.photo_path}
            photoActions={{
                uploadUrl: storeCoachPhoto.url(coach),
                removeUrl: destroyCoachPhoto.url(coach),
                removeQuestion: t(
                    "Are you sure you want to remove this coach's photo?",
                ),
            }}
            caption={
                coach.pno ? `${t('PNO')}: ${coach.pno}` : t('Coach profile')
            }
            badges={
                <>
                    <Badge variant={isActiveInTeam ? 'default' : 'outline'}>
                        {isActiveInTeam ? t('Active') : t('Inactive')}
                    </Badge>
                    {coach.coach_status ? (
                        <Badge variant="outline">
                            {t('Profile')}: {statusLabel(coach.coach_status, t)}
                        </Badge>
                    ) : null}
                    {coach.linked_member && (
                        <PlayerCoachBadge
                            memberId={coach.linked_member.id}
                            memberName={coach.linked_member.full_name}
                            pno={coach.linked_member.pno}
                            variant="chip"
                        />
                    )}
                </>
            }
        />
    );
}
