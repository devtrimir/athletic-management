import { Trophy } from 'lucide-react';
import { NoAchievements } from '@/components/shared/achievements/no-achievements';
import { useTranslation } from '@/hooks/use-translation';
import { achievementsByPeriod } from '@/lib/coach';
import { PlayingAchievementDialog } from './playing-achievement-dialog';
import { RecordedAchievementsTable } from './recorded-achievements-table';
import type { PlayingAchievementSport, RecordedAchievement } from './types';

/** Achievements typed in on this page, with one table for each recruitment period. */
export function RecordedAchievementsList({
    coach,
    achievements,
    sports,
    emptyMessage,
}: {
    coach: { id: number };
    achievements: RecordedAchievement[];
    sports: PlayingAchievementSport[];
    emptyMessage: string;
}) {
    const { t } = useTranslation();

    if (achievements.length === 0) {
        return (
            <NoAchievements
                icon={Trophy}
                title={t('No playing career achievements recorded')}
                message={emptyMessage}
                action={
                    <PlayingAchievementDialog coach={coach} sports={sports} />
                }
            />
        );
    }

    return (
        <div className="divide-y">
            {achievementsByPeriod(achievements, t).map((group) => (
                <div key={group.label} className="py-3">
                    <div className="flex items-center gap-2 px-4 pb-2">
                        <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                            {group.label}
                        </h4>
                        <span className="text-xs text-muted-foreground">
                            {group.achievements.length}
                        </span>
                    </div>
                    <RecordedAchievementsTable
                        coach={coach}
                        achievements={group.achievements}
                        sports={sports}
                    />
                </div>
            ))}
        </div>
    );
}
