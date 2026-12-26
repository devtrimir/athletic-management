import {
    store,
    update,
} from '@/actions/App/Http/Controllers/CoachPlayingAchievementController';
import {
    cleanedValues,
    findErrors,
    recordedAchievementValues,
} from '@/components/shared/achievements/recorded/recorded-achievement-values';
import type { RecordedAchievement } from '@/components/shared/achievements/recorded/types';
import { useAchievementDialog } from '@/components/shared/achievements/use-achievement-dialog';
import { useTranslation } from '@/hooks/use-translation';

/** Values of the add or edit form. Without an achievement the form starts empty. */
export function usePlayingAchievementForm(
    coach: { id: number },
    achievement?: RecordedAchievement,
) {
    const { t } = useTranslation();
    const dialog = useAchievementDialog({
        initialData: recordedAchievementValues(achievement),
        isEditing: achievement !== undefined,
    });

    function save(): void {
        const url = achievement
            ? update.url({ coach, playingAchievement: achievement })
            : store.url(coach);

        dialog.save(
            url,
            cleanedValues(dialog.data),
            findErrors(dialog.data, t),
        );
    }

    return { dialog, save };
}
