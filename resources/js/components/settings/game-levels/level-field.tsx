import { useState } from 'react';
import { FormField } from '@/components/members/form/form-field';
import { OptionSelect } from '@/components/shared/achievements/option-select';
import { useTranslation } from '@/hooks/use-translation';
import type { GameLevel } from './types';

/** Level of a competition; choosing another one moves the competition. */
export function LevelField({
    levels,
    initialLevelId,
    error,
}: {
    levels: GameLevel[];
    initialLevelId: number;
    error?: string;
}) {
    const { t } = useTranslation();
    const [levelId, setLevelId] = useState(String(initialLevelId));

    return (
        <FormField label={t('Game level')} htmlFor="game_level" error={error}>
            <input type="hidden" name="game_level_id" value={levelId} />
            <OptionSelect
                id="game_level"
                className="w-full"
                value={levelId}
                options={levels.map((level) => ({
                    value: String(level.id),
                    label: level.name_en,
                }))}
                onChange={setLevelId}
            />
        </FormField>
    );
}
