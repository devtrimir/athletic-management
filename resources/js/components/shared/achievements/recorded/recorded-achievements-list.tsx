import { Trophy } from 'lucide-react';
import type { ReactNode } from 'react';
import { NoAchievements } from '@/components/shared/achievements/no-achievements';
import { useTranslation } from '@/hooks/use-translation';
import { achievementsByPeriod } from '@/lib/coach';
import { RecordedAchievementsTable } from './recorded-achievements-table';
import type { RecordedAchievement } from './types';

/** Typed-in achievements, with one table for each recruitment period. */
export function RecordedAchievementsList<
    Achievement extends RecordedAchievement,
>({
    achievements,
    emptyTitle,
    emptyMessage,
    addButton,
    renderActions,
    showPosition,
}: {
    achievements: Achievement[];
    emptyTitle: string;
    emptyMessage: string;
    addButton: ReactNode;
    /** Edit and delete buttons of one row. */
    renderActions: (achievement: Achievement) => ReactNode;
    showPosition?: boolean;
}) {
    const { t } = useTranslation();

    if (achievements.length === 0) {
        return (
            <NoAchievements
                icon={Trophy}
                title={emptyTitle}
                message={emptyMessage}
                action={addButton}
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
                        achievements={group.achievements}
                        renderActions={renderActions}
                        showPosition={showPosition}
                    />
                </div>
            ))}
        </div>
    );
}
