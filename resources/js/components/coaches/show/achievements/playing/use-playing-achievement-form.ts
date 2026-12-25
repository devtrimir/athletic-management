import {
    store,
    update,
} from '@/actions/App/Http/Controllers/CoachPlayingAchievementController';
import { useAchievementDialog } from '@/components/shared/achievements/use-achievement-dialog';
import { useTranslation } from '@/hooks/use-translation';
import { normalizeDateInput } from '@/lib/dates';
import type { RecordedAchievement } from './types';

function formValues(achievement?: RecordedAchievement) {
    return {
        title: achievement?.title ?? '',
        period: achievement?.period ?? 'POST_RECRUITMENT',
        level: achievement?.level ?? 'NATIONAL',
        competition_details: achievement?.competition_details ?? '',
        event_date: achievement?.event_date ?? '',
        venue: achievement?.venue ?? '',
        sport_id: achievement?.sport ? String(achievement.sport.id) : '',
        event: achievement?.event ?? '',
        medal_type: achievement?.medal_type ?? '',
        event_type: (achievement?.event_type ?? 'team') as string,
        position: achievement?.position?.toString() ?? '',
        achieved_on: achievement?.achieved_on ?? '',
        remarks: achievement?.remarks ?? '',
    };
}

type FormValues = ReturnType<typeof formValues>;

/** Message for each field that has to be corrected before the form can be sent. */
function findErrors(
    data: FormValues,
    t: (key: string) => string,
): Partial<Record<keyof FormValues, string>> {
    const errors: Partial<Record<keyof FormValues, string>> = {};
    const invalidDate = t('Enter a valid date in dd/mm/yyyy format.');

    if (!data.title.trim()) {
        errors.title = t('Title is required.');
    }

    if (!data.sport_id) {
        errors.sport_id = t('Sport is required.');
    }

    if (!data.event_date.trim()) {
        errors.event_date = t('Event date is required.');
    } else if (normalizeDateInput(data.event_date) === null) {
        errors.event_date = invalidDate;
    }

    if (normalizeDateInput(data.achieved_on) === null) {
        errors.achieved_on = invalidDate;
    }

    return errors;
}

/** Values of the add or edit form. Without an achievement the form starts empty. */
export function usePlayingAchievementForm(
    coach: { id: number },
    achievement?: RecordedAchievement,
) {
    const { t } = useTranslation();
    const dialog = useAchievementDialog<FormValues>({
        initialData: formValues(achievement),
        isEditing: achievement !== undefined,
    });

    function save(): void {
        const { data } = dialog;
        const url = achievement
            ? update.url({ coach, playingAchievement: achievement })
            : store.url(coach);

        dialog.save(
            url,
            {
                title: data.title.trim(),
                event_date: normalizeDateInput(data.event_date) ?? '',
                achieved_on: normalizeDateInput(data.achieved_on) ?? '',
                position: data.position.trim(),
            },
            findErrors(data, t),
        );
    }

    return { dialog, save };
}

export type PlayingAchievementForm = ReturnType<
    typeof usePlayingAchievementForm
>['dialog'];
