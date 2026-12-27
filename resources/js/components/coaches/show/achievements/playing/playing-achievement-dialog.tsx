import { AchievementDialog } from '@/components/shared/achievements/achievement-dialog';
import { RecordedAchievementFormFields } from '@/components/shared/achievements/recorded/recorded-achievement-form-fields';
import type {
    AchievementSport,
    RecordedAchievement,
} from '@/components/shared/achievements/recorded/types';
import { useTranslation } from '@/hooks/use-translation';
import { usePlayingAchievementForm } from './use-playing-achievement-form';

/** Button that opens the form: edits the given achievement, or adds one without it. */
export function PlayingAchievementDialog({
    coach,
    achievement,
    sports,
}: {
    coach: { id: number };
    achievement?: RecordedAchievement;
    sports: AchievementSport[];
}) {
    const { t } = useTranslation();
    const { dialog, save } = usePlayingAchievementForm(coach, achievement);

    return (
        <AchievementDialog
            dialog={dialog}
            addLabel={t('Add playing career achievement')}
            editLabel={t('Edit playing career achievement')}
            onSave={save}
        >
            <RecordedAchievementFormFields
                form={dialog}
                idSuffix={String(achievement?.id ?? 'new')}
                sports={sports}
            />
        </AchievementDialog>
    );
}
