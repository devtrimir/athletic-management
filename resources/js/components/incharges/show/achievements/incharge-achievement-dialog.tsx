import { AchievementDialog } from '@/components/shared/achievements/achievement-dialog';
import { RecordedAchievementFormFields } from '@/components/shared/achievements/recorded/recorded-achievement-form-fields';
import { useTranslation } from '@/hooks/use-translation';
import { CategoryFields } from './category-fields';
import type { InchargeAchievement, InchargeAchievementOptions } from './types';
import { useInchargeAchievementForm } from './use-incharge-achievement-form';

/** Button that opens the form: edits the given achievement, or adds one without it. */
export function InchargeAchievementDialog({
    incharge,
    achievement,
    options,
}: {
    incharge: { id: number };
    achievement?: InchargeAchievement;
    options: InchargeAchievementOptions;
}) {
    const { t } = useTranslation();
    const { dialog, save } = useInchargeAchievementForm(
        incharge,
        options.sports,
        achievement,
    );

    return (
        <AchievementDialog
            dialog={dialog}
            addLabel={t('Add achievement')}
            editLabel={t('Edit achievement')}
            onSave={save}
        >
            <RecordedAchievementFormFields
                form={dialog}
                idSuffix={String(achievement?.id ?? 'new')}
                sports={options.sports}
                levels={options.levels}
            >
                <CategoryFields form={dialog} />
            </RecordedAchievementFormFields>
        </AchievementDialog>
    );
}
