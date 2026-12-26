import { Link } from '@inertiajs/react';
import { Users } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { TableCell, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { genderClassLabel } from '@/lib/events';
import { resolveRankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { cn } from '@/lib/utils';
import type { EventMedals, EventPlayer, EventRow } from '../types';
import { EventActions } from './event-actions';
import { NO_MEDALS, medalTotal } from './event-groups';

const BADGE_COLORS = {
    amber: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
    slate: 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300',
    emerald:
        'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300',
};

/**
 * One line for each player. The cells about the event span all lines, and so
 * do the medals of a team event, which belong to the team.
 */
export function EventTableRows({
    event,
    serial,
    eventUrl,
    ranks,
    onEdit,
    onDelete,
}: {
    event: EventRow;
    serial: number;
    eventUrl: string;
    ranks: RankOption[];
    onEdit: () => void;
    onDelete: () => void;
}) {
    const { t } = useTranslation();
    const { players, more_players, total_players } = event.participant_previews;
    const allPlayers = [...players, ...more_players];
    const lines = allPlayers.length > 0 ? allPlayers : [null];
    const rowSpan = lines.length;
    const isTeamEvent = event.event_type === 'team';

    return lines.map((player, index) => {
        const isFirst = index === 0;
        const playerMedals = player?.medals_by_type ?? NO_MEDALS;

        return (
            <TableRow key={index} className="align-middle">
                {isFirst && (
                    <>
                        <Cell
                            rowSpan={rowSpan}
                            className="w-14 text-[11px] text-muted-foreground tabular-nums"
                        >
                            {serial}
                        </Cell>
                        <Cell rowSpan={rowSpan}>
                            <EventName event={event} url={eventUrl} />
                        </Cell>
                    </>
                )}
                <PlayerCells player={player} ranks={ranks} />
                {isFirst && (
                    <>
                        <Cell rowSpan={rowSpan} className="w-20">
                            <EventBadge color="amber">
                                {genderClassLabel(event.gender_class, t)}
                            </EventBadge>
                        </Cell>
                        <Cell rowSpan={rowSpan} className="w-20">
                            <EventBadge color="slate">
                                {isTeamEvent ? t('Team') : t('Individual')}
                            </EventBadge>
                        </Cell>
                        <Cell rowSpan={rowSpan} className="w-20">
                            <EventBadge color="emerald">
                                <Users className="h-3.5 w-3.5" />
                                {total_players || event.participations_count}
                            </EventBadge>
                        </Cell>
                    </>
                )}
                {isTeamEvent && isFirst && (
                    <MedalCells
                        medals={event.medals_by_type}
                        total={event.medals_count}
                        rowSpan={rowSpan}
                    />
                )}
                {!isTeamEvent && (
                    <MedalCells
                        medals={playerMedals}
                        total={medalTotal(playerMedals)}
                    />
                )}
                {isFirst && (
                    <TableCell
                        rowSpan={rowSpan}
                        className="sticky right-0 z-10 w-0 bg-card px-1.5 py-1 text-center align-middle"
                    >
                        <EventActions
                            eventUrl={eventUrl}
                            canEdit={event.can_update_structure}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    </TableCell>
                )}
            </TableRow>
        );
    });
}

function Cell({ className, ...props }: ComponentProps<typeof TableCell>) {
    return (
        <TableCell
            className={cn('px-2 py-1.5 text-center align-middle', className)}
            {...props}
        />
    );
}

function EventBadge({
    color,
    children,
}: {
    color: keyof typeof BADGE_COLORS;
    children: ReactNode;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
                BADGE_COLORS[color],
            )}
        >
            {children}
        </span>
    );
}

function cleanText(value: string | null): string {
    return (value ?? '').trim().replace(/\s+/g, ' ');
}

/**
 * An official event with a weight category is known by its weight, so its name
 * goes below. The discipline is not shown: it is the same for a whole sport.
 */
function EventName({ event, url }: { event: EventRow; url: string }) {
    const { t } = useTranslation();
    const name = cleanText(event.name);
    const weight = cleanText(event.weight_category);
    const isKnownByWeight = event.event_source === 'official' && weight !== '';

    return (
        <div className="space-y-1 text-center">
            <Link
                href={url}
                className="inline-block leading-snug font-medium hover:underline"
            >
                {isKnownByWeight ? weight : name || t('Event')}
            </Link>
            {isKnownByWeight && name && (
                <p className="text-xs text-muted-foreground">{name}</p>
            )}
        </div>
    );
}

function PlayerCells({
    player,
    ranks,
}: {
    player: EventPlayer | null;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const rank = resolveRankLabel(player?.rank, ranks, '');
    const textClass = (isKnown: boolean) =>
        isKnown ? 'font-medium text-foreground' : 'text-muted-foreground';

    return (
        <>
            <Cell className="w-20 text-[11px] whitespace-nowrap text-muted-foreground tabular-nums">
                {player?.pno ?? '—'}
            </Cell>
            <Cell className="w-32">
                <span className={textClass(rank !== '')}>{rank || '—'}</span>
            </Cell>
            <Cell className="min-w-40">
                <span className={textClass(player !== null)}>
                    {player ? player.full_name : t('No participants')}
                </span>
            </Cell>
            <Cell className="w-36 text-muted-foreground">
                {player?.sport_profile?.sport_event ?? '—'}
            </Cell>
        </>
    );
}

function MedalCells({
    medals,
    total,
    rowSpan,
}: {
    medals: EventMedals;
    total: number;
    rowSpan?: number;
}) {
    return (
        <>
            <Cell rowSpan={rowSpan} className="w-12 tabular-nums">
                <span className="text-amber-600">{medals.gold}</span>
            </Cell>
            <Cell rowSpan={rowSpan} className="w-12 tabular-nums">
                {medals.silver}
            </Cell>
            <Cell rowSpan={rowSpan} className="w-12 tabular-nums">
                {medals.bronze}
            </Cell>
            <Cell rowSpan={rowSpan} className="w-12 tabular-nums">
                <span className="text-emerald-700 dark:text-emerald-300">
                    {medals.merit}
                </span>
            </Cell>
            <Cell rowSpan={rowSpan} className="w-14 tabular-nums">
                <span className="font-semibold">{total}</span>
            </Cell>
        </>
    );
}
