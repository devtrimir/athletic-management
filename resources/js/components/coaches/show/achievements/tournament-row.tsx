import { Badge } from '@/components/ui/badge';
import { TableCell, TableRow } from '@/components/ui/table';
import type { ExpandedRows } from '@/hooks/use-expanded-rows';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatDateRange } from '@/lib/dates';
import { MEDAL_TYPES } from '@/lib/medals';
import { resolveRankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { EventTable } from './event-table';
import { ExpandCell, NestedRow } from './table-parts';
import type { TournamentGroup } from './tournament-groups';
import type { MedalCounts } from './types';

const RUPEE_DECIMALS = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

/** Each different value once, or a dash when there are none. */
function listOnce(
    values: (string | null)[],
    format: (value: string) => string,
): string {
    const present = values.filter((value): value is string => Boolean(value));

    return [...new Set(present)].map(format).join(', ') || '—';
}

function highestMedal(counts: MedalCounts, t: (key: string) => string): string {
    const medal = MEDAL_TYPES.find((type) => counts[type] > 0);

    return medal ? `${t(medal)}: ${counts[medal]}` : '—';
}

function TournamentCell({
    tournament,
}: {
    tournament: TournamentGroup['tournament'];
}) {
    const dates = formatDateRange(
        tournament.date_from,
        tournament.date_to,
        ' - ',
        '',
    );

    return (
        <TableCell>
            <div className="min-w-52 space-y-1">
                <div className="font-medium">{tournament.name}</div>
                <div className="text-muted-foreground">
                    {[tournament.venue, dates].filter(Boolean).join(' · ') ||
                        '—'}
                </div>
            </div>
        </TableCell>
    );
}

function PrizeCells({
    group: { rewards, prizeMoney },
}: {
    group: TournamentGroup;
}) {
    const { t } = useTranslation();
    const hasReward = rewards.length > 0;

    return (
        <>
            <TableCell>{hasReward ? t('Yes') : t('No')}</TableCell>
            <TableCell>{hasReward ? t('Cash reward') : '—'}</TableCell>
            <TableCell className="text-right">
                {prizeMoney > 0
                    ? `₹${prizeMoney.toLocaleString('en-IN', RUPEE_DECIMALS)}`
                    : '—'}
            </TableCell>
            <TableCell>
                {listOnce(
                    rewards.map((reward) => reward.cash_reward_date),
                    (date) => formatDate(date),
                )}
            </TableCell>
        </>
    );
}

function PromotionCells({
    promotions,
    ranks,
}: {
    promotions: TournamentGroup['promotions'];
    ranks: RankOption[];
}) {
    const { t } = useTranslation();

    return (
        <>
            <TableCell>{promotions.length > 0 ? t('Yes') : t('No')}</TableCell>
            <TableCell>
                {listOnce(
                    promotions.map((promotion) => promotion.to_rank),
                    (rank) => resolveRankLabel(rank, ranks, ''),
                )}
            </TableCell>
            <TableCell>
                {listOnce(
                    promotions.map((promotion) => promotion.promotion_date),
                    (date) => formatDate(date),
                )}
            </TableCell>
        </>
    );
}

export function TournamentRow({
    group,
    number,
    columnCount,
    ranks,
    expandedRows,
}: {
    group: TournamentGroup;
    number: number;
    columnCount: number;
    ranks: RankOption[];
    expandedRows: ExpandedRows;
}) {
    const { t } = useTranslation();
    const { tournament, session, team, events } = group;
    const expanded = expandedRows.isExpanded(group.id);

    return (
        <>
            <TableRow
                className="cursor-pointer align-top"
                onClick={() => expandedRows.toggle(group.id)}
            >
                <ExpandCell expanded={expanded} number={number} />
                <TournamentCell tournament={tournament} />
                <TableCell>
                    <Badge variant="outline">
                        {tournament.tier_code ?? t('Unknown')}
                    </Badge>
                </TableCell>
                <TableCell>{session.name}</TableCell>
                <TableCell>{team.name}</TableCell>
                <TableCell className="text-right">{events.length}</TableCell>
                <TableCell className="text-right">
                    {group.playerCount}
                </TableCell>
                <TableCell>{highestMedal(group.medalCounts, t)}</TableCell>
                <PrizeCells group={group} />
                <PromotionCells promotions={group.promotions} ranks={ranks} />
            </TableRow>
            {expanded && (
                <NestedRow columnCount={columnCount}>
                    <EventTable events={events} expandedRows={expandedRows} />
                </NestedRow>
            )}
        </>
    );
}
