import { usePage } from '@inertiajs/react';
import { resolveRankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';

/** Returns a function that writes a member's PNO and rank on one line. */
export function useMemberSummary(ranks: RankOption[]) {
    const { locale } = usePage().props;

    return (member: { pno: string | null; rank: string | null }): string =>
        [member.pno, resolveRankLabel(member.rank, ranks, locale)]
            .filter(Boolean)
            .join(' / ');
}
