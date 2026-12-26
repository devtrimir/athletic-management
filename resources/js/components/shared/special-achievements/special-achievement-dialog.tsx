import { AchievementDialog } from '@/components/shared/achievements/achievement-dialog';
import { useTranslation } from '@/hooks/use-translation';
import { SpecialAchievementFormFields } from './special-achievement-form-fields';
import type { SpecialAchievementRoutes, SpecialAchievementRow } from './types';
import { useSpecialAchievementForm } from './use-special-achievement-form';

/** Button that opens the form: edits the given row, or adds one without it. */
export function SpecialAchievementDialog({
    routes,
    row,
}: {
    routes: SpecialAchievementRoutes;
    row?: SpecialAchievementRow;
}) {
    const { t } = useTranslation();
    const { dialog, save } = useSpecialAchievementForm(routes, row);

    return (
        <AchievementDialog
            dialog={dialog}
            addLabel={t('Add special achievement')}
            editLabel={t('Edit special achievement')}
            onSave={save}
        >
            <SpecialAchievementFormFields form={dialog} row={row} />
        </AchievementDialog>
    );
}
