import { normalizeDateInput } from '@/lib/dates';
import type { RecordedAchievement } from './types';

/** Starting values of the form. Without an achievement the form starts empty. */
export function recordedAchievementValues(achievement?: RecordedAchievement) {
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

export type RecordedAchievementValues = ReturnType<
    typeof recordedAchievementValues
>;

type RecordedAchievementErrors = Partial<
    Record<keyof RecordedAchievementValues, string>
>;

/** The part of an achievement dialog that the shared form fields need. */
export type RecordedAchievementForm = {
    data: RecordedAchievementValues;
    errors: RecordedAchievementErrors;
    setField: (field: keyof RecordedAchievementValues, value: string) => void;
};

/** Values in the format that the server accepts, for the fields that need it. */
export function cleanedValues(data: RecordedAchievementValues) {
    return {
        title: data.title.trim(),
        event_date: normalizeDateInput(data.event_date) ?? '',
        achieved_on: normalizeDateInput(data.achieved_on) ?? '',
        position: data.position.trim(),
    };
}

/** Message for each field that has to be corrected before the form can be sent. */
export function findErrors(
    data: RecordedAchievementValues,
    t: (key: string) => string,
): RecordedAchievementErrors {
    const errors: RecordedAchievementErrors = {};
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
