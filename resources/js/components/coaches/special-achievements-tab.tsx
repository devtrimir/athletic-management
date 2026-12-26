import { destroy, store, update } from '@/actions/App/Http/Controllers/CoachSpecialAchievementController';
import { SpecialAchievementsTab } from '@/components/shared/special-achievements/special-achievements-tab';
import type { SpecialAchievementsData } from '@/components/shared/special-achievements/types';

export function CoachSpecialAchievementsTab({
    coach,
    data,
}: {
    coach: { id: number };
    data: SpecialAchievementsData | undefined;
}) {
    return (
        <SpecialAchievementsTab
            data={data}
            routes={{
                store: () => store.url(coach),
                update: (row) =>
                    update.url({ coach, specialAchievement: row }),
                destroy: (row) =>
                    destroy.url({ coach, specialAchievement: row }),
            }}
        />
    );
}
