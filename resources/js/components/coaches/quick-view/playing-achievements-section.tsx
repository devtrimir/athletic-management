import { useTranslation } from '@/hooks/use-translation';
import {
    achievementsByPeriod,
    legacyAchievementCells,
    legacyAchievementHeadings,
    memberAchievementCells,
    memberAchievementHeadings,
    playingAchievementsTitle,
} from './helpers';
import { TableSection } from './table-section';
import type { CoachPreview } from './types';

/** Medals the coach won as a player. */
export function PlayingAchievementsSection({ data }: { data: CoachPreview }) {
    const { t } = useTranslation();
    const title = playingAchievementsTitle(data.playing_achievements_source, t);

    if (data.playing_achievements_source === 'member') {
        const rows = data.playing_achievements.map((achievement) => ({
            id: achievement.id,
            cells: memberAchievementCells(achievement, t),
        }));

        return (
            <TableSection
                title={title}
                headings={memberAchievementHeadings(t)}
                groups={[{ rows }]}
            />
        );
    }

    const groups = achievementsByPeriod(data.playing_achievements, t).map(
        ({ label, achievements }) => ({
            label,
            rows: achievements.map((achievement) => ({
                id: achievement.id,
                cells: legacyAchievementCells(
                    achievement,
                    achievement.event_date,
                    t,
                ),
            })),
        }),
    );

    return (
        <TableSection
            title={title}
            headings={legacyAchievementHeadings(t)}
            groups={groups}
        />
    );
}
