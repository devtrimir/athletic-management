import { destroy } from '@/actions/App/Http/Controllers/CoachPlayingAchievementController';
import { DeleteAchievementButton } from '@/components/shared/achievements/delete-achievement-button';
import { RecordedAchievementsList } from '@/components/shared/achievements/recorded/recorded-achievements-list';
import type {
    AchievementSport,
    RecordedAchievement,
} from '@/components/shared/achievements/recorded/types';
import { useTranslation } from '@/hooks/use-translation';
import { PlayingAchievementDialog } from './playing-achievement-dialog';

/** Playing-career achievements typed in on the coach's profile. */
export function RecordedPlayingAchievements({
    coach,
    achievements,
    sports,
    emptyMessage,
}: {
    coach: { id: number };
    achievements: RecordedAchievement[];
    sports: AchievementSport[];
    emptyMessage: string;
}) {
    const { t } = useTranslation();

    return (
        <RecordedAchievementsList
            achievements={achievements}
            emptyTitle={t('No playing career achievements recorded')}
            emptyMessage={emptyMessage}
            addButton={
                <PlayingAchievementDialog coach={coach} sports={sports} />
            }
            renderActions={(achievement) => (
                <>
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
                </>
            )}
        />
    );
}
