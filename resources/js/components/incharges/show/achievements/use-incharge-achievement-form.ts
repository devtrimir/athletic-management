import {
    store,
    update,
} from '@/actions/App/Http/Controllers/InchargeAchievementController';
import {
    cleanedValues,
    findErrors,
    recordedAchievementValues,
} from '@/components/shared/achievements/recorded/recorded-achievement-values';
import type { AchievementSport } from '@/components/shared/achievements/recorded/types';
import { useAchievementDialog } from '@/components/shared/achievements/use-achievement-dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { InchargeAchievement } from './types';

const POSITION_OF_MEDAL: Record<string, string> = {
    GOLD: '1',
    SILVER: '2',
    BRONZE: '3',
};

const MEDAL_OF_POSITION: Record<string, string> = {
    '1': 'GOLD',
    '2': 'SILVER',
    '3': 'BRONZE',
};

/** Older achievements have only the name of their sport, not its id. */
function findSportId(
    achievement: InchargeAchievement | undefined,
    sports: AchievementSport[],
): string {
    const sportId =
        achievement?.sport_id ??
        sports.find((sport) => sport.name === achievement?.sport_discipline)
            ?.id;

    return sportId ? String(sportId) : '';
}

function formValues(
    achievement: InchargeAchievement | undefined,
    sports: AchievementSport[],
) {
    return {
        ...recordedAchievementValues(achievement),
        sport_id: findSportId(achievement, sports),
        sport_discipline: achievement?.sport_discipline ?? '',
        discipline: achievement?.discipline ?? '',
        weight_category: achievement?.weight_category ?? '',
        gender_class: achievement?.gender_class ?? '',
    };
}

type FormValues = ReturnType<typeof formValues>;

/** Values of the add or edit form. Without an achievement the form starts empty. */
export function useInchargeAchievementForm(
    incharge: { id: number },
    sports: AchievementSport[],
    achievement?: InchargeAchievement,
) {
    const { t } = useTranslation();
    const dialog = useAchievementDialog({
        initialData: formValues(achievement, sports),
        isEditing: achievement !== undefined,
    });

    /** Medal and position follow each other: gold is always first place. */
    function setField(field: keyof FormValues, value: string): void {
        dialog.setField(field, value);

        if (field === 'medal_type') {
            dialog.setField('position', POSITION_OF_MEDAL[value] ?? '');
        }

        if (field === 'position') {
            dialog.setField('medal_type', MEDAL_OF_POSITION[value] ?? '');
        }
    }

    function save(): void {
        const { data } = dialog;
        const sport = sports.find(({ id }) => String(id) === data.sport_id);
        const url = achievement
            ? update.url({ incharge, achievement })
            : store.url(incharge);

        dialog.save(
            url,
            { ...cleanedValues(data), sport_discipline: sport?.name ?? '' },
            findErrors(data, t),
        );
    }

    return { dialog: { ...dialog, setField }, save };
}

export type InchargeAchievementForm = ReturnType<
    typeof useInchargeAchievementForm
>['dialog'];
