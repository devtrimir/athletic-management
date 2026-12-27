import { Trophy } from 'lucide-react';
import type { ReactNode } from 'react';
import { AchievementsHeader } from '@/components/shared/achievements/achievements-header';
import { NoAchievements } from '@/components/shared/achievements/no-achievements';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { PlayingAchievementDialog } from './playing-achievement-dialog';
import { RecordedPlayingAchievements } from './recorded-playing-achievements';
import { TournamentAchievementsTable } from './tournament-achievements-table';
import type { LinkedAthleteAchievementsData } from './types';

function Panel({
    title,
    description,
    aside,
    children,
}: {
    title: string;
    description: string;
    aside: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="rounded-xl border bg-card">
            <div className="flex items-center justify-between border-b px-6 py-4">
                <div>
                    <h4 className="text-sm font-semibold">{title}</h4>
                    <p className="text-xs text-muted-foreground">
                        {description}
                    </p>
                </div>
                {aside}
            </div>
            {children}
        </div>
    );
}

/** For a coach who is also a member: tournament medals, then achievements typed in here. */
export function LinkedAthleteAchievements({
    coach,
    data,
}: {
    coach: { id: number };
    data: LinkedAthleteAchievementsData;
}) {
    const { t } = useTranslation();
    const { records, pre_recruitment_records, sports, summary } = data;
    const isArchived = data.linked_member.is_archived;

    return (
        <>
            <AchievementsHeader
                icon={Trophy}
                title={t('Playing career achievements')}
                badge={
                    <Badge
                        variant="outline"
                        className={
                            isArchived ? '' : 'border-primary/30 text-primary'
                        }
                    >
                        {isArchived
                            ? t('Archived athlete')
                            : t('Linked Athlete')}
                    </Badge>
                }
                description={t(
                    'Derived from personal tournament achievements and recorded pre-recruitment accomplishments.',
                )}
                totals={[
                    { label: t('Total'), value: summary.total },
                    {
                        label: t('Tournaments'),
                        value: summary.tournament_medals,
                    },
                    {
                        label: t('Prior / Direct'),
                        value: summary.pre_recruitment_medals,
                    },
                ]}
            />
            <div className="space-y-6">
                <Panel
                    title={t('Departmental Tournament Medals')}
                    description={t(
                        'Official medals won in police games and departmental tournaments as an athlete.',
                    )}
                    aside={
                        <Badge variant="secondary">
                            {records.length} {t('Medals')}
                        </Badge>
                    }
                >
                    {records.length > 0 ? (
                        <TournamentAchievementsTable achievements={records} />
                    ) : (
                        <NoAchievements
                            icon={Trophy}
                            title={t('No playing career achievements recorded')}
                            message={t(
                                'No tournament achievements are recorded for the linked member yet.',
                            )}
                        />
                    )}
                </Panel>
                <Panel
                    title={t('Prior / Pre-Recruitment Achievements')}
                    description={t(
                        'Achievements, national/state medals, or certificates prior to recruitment or off-duty.',
                    )}
                    aside={
                        <div className="flex items-center gap-2">
                            <Badge variant="outline">
                                {pre_recruitment_records.length} {t('records')}
                            </Badge>
                            <PlayingAchievementDialog
                                coach={coach}
                                sports={sports}
                            />
                        </div>
                    }
                >
                    <RecordedPlayingAchievements
                        coach={coach}
                        achievements={pre_recruitment_records}
                        sports={sports}
                        emptyMessage={t(
                            'No prior or pre-recruitment achievements recorded yet. Click "Add achievement" to record one.',
                        )}
                    />
                </Panel>
            </div>
        </>
    );
}
