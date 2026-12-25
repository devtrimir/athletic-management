import { Trophy } from 'lucide-react';
import { AchievementsHeader } from '@/components/shared/achievements/achievements-header';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { LinkedAthleteAchievements } from './linked-athlete-achievements';
import { PlayingAchievementDialog } from './playing-achievement-dialog';
import { RecordedPlayingAchievements } from './recorded-playing-achievements';
import type {
    PlayingAchievementsData,
    RecordedAchievementsData,
} from './types';

/** For a coach without a member record: only what was typed in here. */
function RecordedAchievements({
    coach,
    data,
}: {
    coach: { id: number };
    data: RecordedAchievementsData | undefined;
}) {
    const { t } = useTranslation();
    const sports = data?.sports ?? [];

    return (
        <>
            <AchievementsHeader
                icon={Trophy}
                title={t('Playing career achievements')}
                badge={<Badge variant="secondary">{t('Legacy')}</Badge>}
                description={t(
                    'Manually recorded playing-career entries (no linked member record).',
                )}
                totals={[
                    { label: t('Total'), value: data?.summary.total ?? 0 },
                    { label: t('Medals'), value: data?.summary.medals ?? 0 },
                ]}
                action={
                    <PlayingAchievementDialog coach={coach} sports={sports} />
                }
            />
            <div className="rounded-xl border bg-card">
                <RecordedPlayingAchievements
                    coach={coach}
                    achievements={data?.records ?? []}
                    sports={sports}
                    emptyMessage={t(
                        'Add medals, positions, or certificates the coach earned as a player here.',
                    )}
                />
            </div>
        </>
    );
}

/** What the coach won as a player. */
export function CoachPlayingAchievementsSection({
    coach,
    data,
}: {
    coach: { id: number };
    data: PlayingAchievementsData | undefined;
}) {
    return (
        <div className="space-y-5 border-t pt-5">
            {data?.source === 'member' ? (
                <LinkedAthleteAchievements coach={coach} data={data} />
            ) : (
                <RecordedAchievements coach={coach} data={data} />
            )}
        </div>
    );
}
