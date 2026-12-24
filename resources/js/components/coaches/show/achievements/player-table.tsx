import { GraduationCap } from 'lucide-react';
import type { ReactNode } from 'react';
import { show as coachOverview } from '@/actions/App/Http/Controllers/CoachController';
import { events as memberEvents } from '@/actions/App/Http/Controllers/MemberProfileTabController';
import { Badge } from '@/components/ui/badge';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { CompactTable, MedalBadge } from './table-parts';
import type { CoachAchievementGroup, CoachAchievementPlayer } from './types';

/** Opens the member's profile with this achievement highlighted. */
function achievementUrl(player: CoachAchievementPlayer, eventId: number) {
    const url = memberEvents.url(player.member, {
        query: {
            highlight_achievement: player.achievement_id,
            highlight_event: eventId,
            highlight_participation: player.participation_id,
        },
    });

    return `${url}#achievement-${player.achievement_id}`;
}

function AchievementLink({
    href,
    className,
    children,
}: {
    href: string;
    className?: string;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className={cn(
                'text-primary underline-offset-4 hover:underline',
                className,
            )}
            title={t('Open member achievement in a new tab')}
        >
            {children}
        </a>
    );
}

/** Marks a player who is also a coach, linked to that coach when known. */
function CoachBadge({ coachId }: { coachId?: number | null }) {
    const { t } = useTranslation();
    const badge = (
        <Badge
            variant="outline"
            className={cn(
                'border-amber-300 bg-amber-50 text-[10px] font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200',
                coachId &&
                    'cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-900/50',
            )}
        >
            <GraduationCap className="mr-1 inline h-3 w-3" />
            {t('Coach')}
        </Badge>
    );

    if (!coachId) {
        return badge;
    }

    return (
        <a
            href={coachOverview.url(coachId)}
            target="_blank"
            rel="noreferrer"
            title={t('Open coach profile in a new tab')}
            className="inline-flex focus:outline-none"
        >
            {badge}
        </a>
    );
}

function PlayerRow({
    player,
    number,
    eventId,
}: {
    player: CoachAchievementPlayer;
    number: number;
    eventId: number;
}) {
    const { t } = useTranslation();
    const { member } = player;
    const url = achievementUrl(player, eventId);

    return (
        <TableRow className="bg-background/80">
            <TableCell className="pl-8 text-muted-foreground">
                {number}
            </TableCell>
            <TableCell>
                <div className="flex flex-wrap items-center gap-1.5">
                    <AchievementLink href={url} className="font-medium">
                        {member.full_name}
                    </AchievementLink>
                    {member.is_coach && (
                        <CoachBadge coachId={member.coach_id} />
                    )}
                </div>
            </TableCell>
            <TableCell>
                {member.pno ? (
                    <AchievementLink href={url}>{member.pno}</AchievementLink>
                ) : (
                    <span className="text-muted-foreground">—</span>
                )}
            </TableCell>
            <TableCell>
                <MedalBadge medal={player.medal_type}>
                    {t(player.medal_type)}
                </MedalBadge>
            </TableCell>
            <TableCell>
                #{player.position ?? player.participation_position ?? '—'}
            </TableCell>
            <TableCell className="max-w-xs text-muted-foreground">
                <span className="line-clamp-2">{player.remarks ?? '—'}</span>
            </TableCell>
        </TableRow>
    );
}

export function PlayerTable({ group }: { group: CoachAchievementGroup }) {
    const { t } = useTranslation();

    return (
        <CompactTable>
            <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="pl-8">{t('S.No.')}</TableHead>
                    <TableHead>{t('Player')}</TableHead>
                    <TableHead>{t('PNO')}</TableHead>
                    <TableHead>{t('Medal')}</TableHead>
                    <TableHead>{t('Position')}</TableHead>
                    <TableHead>{t('Remarks')}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {group.players.map((player, index) => (
                    <PlayerRow
                        key={`${player.achievement_id}-${player.member.id}`}
                        player={player}
                        number={index + 1}
                        eventId={group.event.id}
                    />
                ))}
            </TableBody>
        </CompactTable>
    );
}
