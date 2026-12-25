import {
    destroy,
    store,
    update,
} from '@/actions/App/Http/Controllers/InchargeSpecialAchievementController';
import { SpecialAchievementsTab } from '@/components/shared/special-achievements/special-achievements-tab';
import type { SpecialAchievementsData } from '@/components/shared/special-achievements/types';

export function InchargeSpecialAchievementsTab({
    incharge,
    data,
}: {
    incharge: { id: number };
    data: SpecialAchievementsData | undefined;
}) {
    return (
        <SpecialAchievementsTab
            data={data}
            confirmDelete
            routes={{
                store: () => store.url(incharge),
                update: (row) =>
                    update.url({ incharge, specialAchievement: row }),
                destroy: (row) =>
                    destroy.url({ incharge, specialAchievement: row }),
            }}
        />
    );
}
