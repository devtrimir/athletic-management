import { usePage } from '@inertiajs/react';
import { resolveRankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import type { RosterMember } from './types';

/** Returns a function giving a member's name with their rank in front. */
export function useMemberName(ranks: RankOption[]) {
    const { locale } = usePage().props as { locale: string };

    return (member: RosterMember | null): string => {
        if (!member?.full_name) {
            return '';
        }

        const rank = resolveRankLabel(member.rank, ranks, locale);

        return rank ? `${rank} ${member.full_name}` : member.full_name;
    };
}
