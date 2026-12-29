import { Link } from '@inertiajs/react';
import { UserRound } from 'lucide-react';
import { show as coachShow } from '@/actions/App/Http/Controllers/CoachController';
import {
    destroy as destroyMemberPhoto,
    store as storeMemberPhoto,
} from '@/actions/App/Http/Controllers/MemberPhotoController';
import { ProfilePhotoCard } from '@/components/shared/profile-photo-card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { statusLabel } from '@/lib/service-status';
import type { LinkedCoach, Member } from './types';

export function MemberIdentityCard({
    member,
    linkedCoach,
}: {
    member: Member;
    linkedCoach?: LinkedCoach | null;
}) {
    const { t } = useTranslation();

    return (
        <ProfilePhotoCard
            name={member.full_name}
            photoPath={member.photo_path}
            photoActions={{
                uploadUrl: storeMemberPhoto.url(member),
                removeUrl: destroyMemberPhoto.url(member),
                removeQuestion: t(
                    "Are you sure you want to remove this member's photo?",
                ),
            }}
            caption={
                member.pno ? `${t('PNO')}: ${member.pno}` : t('Member profile')
            }
            badges={
                <>
                    <Badge
                        variant={
                            member.current_status === 'ACTIVE'
                                ? 'default'
                                : 'outline'
                        }
                    >
                        {statusLabel(member.current_status, t)}
                    </Badge>
                    {linkedCoach && (
                        <Badge
                            variant="secondary"
                            className="gap-1 border-primary/20 bg-primary/5 text-primary"
                        >
                            <UserRound className="h-3 w-3" />
                            <Link
                                href={coachShow.url(linkedCoach.id)}
                                className="hover:underline"
                            >
                                {t('Coach')}: {linkedCoach.full_name}
                            </Link>
                        </Badge>
                    )}
                </>
            }
        />
    );
}
