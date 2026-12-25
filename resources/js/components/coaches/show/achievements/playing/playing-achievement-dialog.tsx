import { AchievementDialog } from '@/components/shared/achievements/achievement-dialog';
import { useTranslation } from '@/hooks/use-translation';
import { PlayingAchievementFormFields } from './playing-achievement-form-fields';
import type { PlayingAchievementSport, RecordedAchievement } from './types';
import { usePlayingAchievementForm } from './use-playing-achievement-form';

/** Button that opens the form: edits the given achievement, or adds one without it. */
export function PlayingAchievementDialog({
    coach,
    achievement,
    sports,
}: {
    coach: { id: number };
    achievement?: RecordedAchievement;
    sports: PlayingAchievementSport[];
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
            <PlayingAchievementFormFields
                form={dialog}
                idSuffix={String(achievement?.id ?? 'new')}
                sports={sports}
            />
        </AchievementDialog>
    );
}
