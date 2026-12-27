import {
    destroy,
    store,
    update,
} from '@/actions/App/Http/Controllers/MemberSpecialAchievementController';
import { SpecialAchievementsTab as SharedSpecialAchievementsTab } from '@/components/shared/special-achievements/special-achievements-tab';
import type { SpecialAchievementsData } from '@/components/shared/special-achievements/types';

export function SpecialAchievementsTab({
    member,
    data,
}: {
    member: { id: number };
    data: SpecialAchievementsData | undefined;
}) {
    return (
        <SharedSpecialAchievementsTab
            data={data}
            routes={{
                store: () => store.url(member),
                update: (row) =>
                    update.url({ member, specialAchievement: row }),
                destroy: (row) =>
                    destroy.url({ member, specialAchievement: row }),
            }}
        />
    );
}
