import { destroy } from '@/actions/App/Http/Controllers/CoachPlayingAchievementController';
import { DeleteAchievementButton } from '@/components/shared/achievements/delete-achievement-button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { PlayingAchievementDialog } from './playing-achievement-dialog';
import {
    CellNote,
    MedalCell,
    ShortTextCell,
    TeamOrIndividualCell,
} from './table-cells';
import type { PlayingAchievementSport, RecordedAchievement } from './types';

function RecordedAchievementRow({
    coach,
    achievement,
    sports,
    number,
}: {
    coach: { id: number };
    achievement: RecordedAchievement;
    sports: PlayingAchievementSport[];
    number: number;
}) {
    const { t } = useTranslation();

    return (
        <TableRow>
            <TableCell className="text-muted-foreground">{number}</TableCell>
            <MedalCell medal={achievement.medal_type} />
            <TableCell className="max-w-[18rem]">
                <div className="truncate font-medium" title={achievement.title}>
                    {achievement.title}
                </div>
                <CellNote text={achievement.competition_details} />
                <CellNote text={achievement.sport?.name} />
            </TableCell>
            <ShortTextCell text={achievement.event} />
            <TeamOrIndividualCell kind={achievement.event_type} />
            <TableCell className="whitespace-nowrap">
                {achievement.level ? t(achievement.level) : '—'}
            </TableCell>
            <TableCell className="whitespace-nowrap">
                {formatDate(achievement.event_date)}
                {achievement.achieved_on ? (
                    <div className="text-xs text-muted-foreground">
                        {t('Achieved on')}:{' '}
                        {formatDate(achievement.achieved_on)}
                    </div>
                ) : null}
            </TableCell>
            <ShortTextCell text={achievement.venue} />
            <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                    <PlayingAchievementDialog
                        coach={coach}
                        achievement={achievement}
                        sports={sports}
                    />
                    <DeleteAchievementButton
                        url={destroy.url({
                            coach,
                            playingAchievement: achievement,
                        })}
                    />
                </div>
            </TableCell>
        </TableRow>
    );
}

export function RecordedAchievementsTable({
    coach,
    achievements,
    sports,
}: {
    coach: { id: number };
    achievements: RecordedAchievement[];
    sports: PlayingAchievementSport[];
}) {
    const { t } = useTranslation();

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead className="w-12">{t('S.No.')}</TableHead>
                    <TableHead>{t('Medal')}</TableHead>
                    <TableHead>{t('Title / Competition')}</TableHead>
                    <TableHead>{t('Event')}</TableHead>
                    <TableHead>{t('Type')}</TableHead>
                    <TableHead>{t('Level')}</TableHead>
                    <TableHead>{t('Date')}</TableHead>
                    <TableHead>{t('Venue')}</TableHead>
                    <TableHead className="text-right">{t('Actions')}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {achievements.map((achievement, index) => (
                    <RecordedAchievementRow
                        key={achievement.id}
                        coach={coach}
                        achievement={achievement}
                        sports={sports}
                        number={index + 1}
                    />
                ))}
            </TableBody>
        </Table>
    );
}
