import { useAchievementDialog } from '@/components/shared/achievements/use-achievement-dialog';
import { useTranslation } from '@/hooks/use-translation';
import { normalizeDateInput } from '@/lib/dates';
import type {
    SpecialAchievementFormData,
    SpecialAchievementRoutes,
    SpecialAchievementRow,
} from './types';

function formValues(row?: SpecialAchievementRow): SpecialAchievementFormData {
    return {
        achievement_type: row?.achievement_type ?? 'COMMENDATION_DISC',
        title: row?.title ?? '',
        awarded_on: row?.awarded_on ?? '',
        issuing_authority: row?.issuing_authority ?? '',
        order_reference: row?.order_reference ?? '',
        order_document: null,
        place: row?.place ?? '',
        remarks: row?.remarks ?? '',
    };
}

/** Values of the add or edit form. Without a row the form starts empty. */
export function useSpecialAchievementForm(
    routes: SpecialAchievementRoutes,
    row?: SpecialAchievementRow,
) {
    const { t } = useTranslation();
    const dialog = useAchievementDialog({
        initialData: formValues(row),
        isEditing: row !== undefined,
    });

    function save(): void {
        const title = dialog.data.title.trim();
        const awardedOn = normalizeDateInput(dialog.data.awarded_on);
        const errors: { title?: string; awarded_on?: string } = {};

        if (!title) {
            errors.title = t('Title is required.');
        }

        if (awardedOn === null) {
            errors.awarded_on = t('Enter a valid date in dd/mm/yyyy format.');
        }

        dialog.save(
            row ? routes.update(row) : routes.store(),
            { title, awarded_on: awardedOn ?? '' },
            errors,
        );
    }

    return { dialog, save };
}

export type SpecialAchievementForm = ReturnType<
    typeof useSpecialAchievementForm
>['dialog'];
