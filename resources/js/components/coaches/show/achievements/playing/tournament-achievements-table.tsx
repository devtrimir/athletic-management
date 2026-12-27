import {
    CellNote,
    EmptyValue,
    MedalCell,
    ShortTextCell,
    TeamOrIndividualCell,
} from '@/components/shared/achievements/table-cells';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatDateRange } from '@/lib/dates';
import type { TournamentAchievement } from './types';

function TournamentAchievementRow({
    achievement,
    number,
}: {
    achievement: TournamentAchievement;
    number: number;
}) {
    const { t } = useTranslation();
    const { tournament, event } = achievement;

    return (
        <TableRow>
            <TableCell className="text-muted-foreground">{number}</TableCell>
            <MedalCell medal={achievement.medal_type} />
            <TableCell className="max-w-[16rem]">
                <div className="truncate font-medium" title={tournament.name}>
                    {tournament.name}
                </div>
                <CellNote text={achievement.session?.name} />
            </TableCell>
            <TableCell className="max-w-[14rem]">
                <div className="truncate" title={event.name}>
                    {event.name}
                </div>
                <CellNote text={achievement.remarks} />
            </TableCell>
            <TeamOrIndividualCell kind={achievement.event_kind} />
            <TableCell className="whitespace-nowrap">
                {achievement.achieved_on
                    ? formatDate(achievement.achieved_on)
                    : formatDateRange(tournament.date_from, tournament.date_to)}
            </TableCell>
            <ShortTextCell text={tournament.venue} />
            <TableCell>
                {tournament.tier_code ? (
                    <Badge variant="outline">{t(tournament.tier_code)}</Badge>
                ) : (
                    <EmptyValue />
                )}
            </TableCell>
            <TableCell className="whitespace-nowrap">
                {achievement.position !== null
                    ? `#${achievement.position}`
                    : '—'}
            </TableCell>
        </TableRow>
    );
}

export function TournamentAchievementsTable({
    achievements,
}: {
    achievements: TournamentAchievement[];
}) {
    const { t } = useTranslation();

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead className="w-12">{t('S.No.')}</TableHead>
                    <TableHead>{t('Medal')}</TableHead>
                    <TableHead>{t('Tournament')}</TableHead>
                    <TableHead>{t('Event')}</TableHead>
                    <TableHead>{t('Kind')}</TableHead>
                    <TableHead>{t('Date')}</TableHead>
                    <TableHead>{t('Venue')}</TableHead>
                    <TableHead>{t('Tier')}</TableHead>
                    <TableHead>{t('Position')}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {achievements.map((achievement, index) => (
                    <TournamentAchievementRow
                        key={achievement.id}
                        achievement={achievement}
                        number={index + 1}
                    />
                ))}
            </TableBody>
        </Table>
    );
}
