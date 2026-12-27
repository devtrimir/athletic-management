import { MedalBadge } from '@/components/shared/medal-badge';
import { MemberRoleTag } from '@/components/teams/show/players/member-badges';
import { useTranslation } from '@/hooks/use-translation';
import { MEDAL_TYPES } from '@/lib/medals';
import type { Member } from './types';

/** Most athletes are plain players, so only another role is worth showing. */
export function TeamCell({ team }: { team: Member['team'] }) {
    if (!team) {
        return '-';
    }

    return (
        <div className="flex flex-wrap items-center justify-center gap-1">
            <span className="min-w-0 break-words">{team.name}</span>
            {team.role && team.role !== 'PLAYER' && (
                <MemberRoleTag role={team.role} />
            )}
        </div>
    );
}

export function MedalsCell({ medals }: { medals: Member['medals'] }) {
    const { t } = useTranslation();
    const wonTypes = MEDAL_TYPES.filter((type) => medals[type]);

    if (wonTypes.length === 0) {
        return '-';
    }

    return (
        <div className="flex flex-wrap justify-center gap-1">
            {wonTypes.map((type) => (
                <MedalBadge key={type} medal={type}>
                    {t(type)}: {medals[type]}
                </MedalBadge>
            ))}
        </div>
    );
}
