import type { RankOption } from '@/lib/ranks';
import { resolveRankLabel } from '@/lib/ranks';
import type { PreviewPlayer } from './types';

export function playerNameWithRank(
    player: PreviewPlayer,
    ranks: RankOption[],
    locale: string,
): string {
    const rank = resolveRankLabel(player.rank, ranks, locale);
    const name = player.full_name ?? '';

    return rank ? `${rank} ${name}` : name;
}
