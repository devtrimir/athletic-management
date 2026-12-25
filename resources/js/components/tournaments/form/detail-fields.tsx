import { Combobox } from '@/components/combobox';
import { FormField } from '@/components/members/form/form-field';
import { namedItems } from '@/components/members/form/options';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import type { TournamentFormOptions } from './types';
import type { TournamentFormState } from './use-tournament-form';

export function DetailFields({
    form: { data, setData, errors },
    options: { sessions, tiers, gameLevels },
}: {
    form: TournamentFormState;
    options: TournamentFormOptions;
}) {
    const { t } = useTranslation();

    return (
        <>
            <FormField
                label={t('Name')}
                htmlFor="name"
                required
                wide
                error={errors.name}
            >
                <Input
                    id="name"
                    value={data.name}
                    onChange={(event) => setData('name', event.target.value)}
                    maxLength={255}
                    required
                />
            </FormField>
            <FormField
                label={t('Session')}
                htmlFor="session_id"
                required
                error={errors.session_id}
            >
                <Combobox
                    id="session_id"
                    value={data.session_id}
                    onValueChange={(value) => setData('session_id', value)}
                    items={namedItems(sessions)}
                    placeholder={t('Select session')}
                    searchPlaceholder={t('Search sessions…')}
                />
            </FormField>
            <FormField
                label={t('Tier')}
                htmlFor="tier_id"
                required
                error={errors.tier_id}
            >
                <Combobox
                    id="tier_id"
                    value={data.tier_id}
                    onValueChange={(value) => setData('tier_id', value)}
                    items={tiers.map(({ id, label }) => ({
                        value: String(id),
                        label,
                    }))}
                    placeholder={t('Select tier')}
                    searchPlaceholder={t('Search tiers…')}
                />
            </FormField>
            <FormField
                label={t('Game level')}
                htmlFor="game_level_id"
                wide
                error={errors.game_level_id}
            >
                <Combobox
                    id="game_level_id"
                    value={data.game_level_id}
                    onValueChange={(value) => setData('game_level_id', value)}
                    items={gameLevels.map(({ id, label, description }) => ({
                        value: String(id),
                        label,
                        description: description ?? undefined,
                    }))}
                    placeholder={t('Select game level')}
                    searchPlaceholder={t('Search game levels…')}
                />
                <p className="text-xs text-muted-foreground">
                    {t(
                        'Pick the game level of this tournament. The points players earn for Gold, Silver, Bronze or Participation come from the points version in force on its start date. Without one, no points are given until you choose it.',
                    )}
                </p>
            </FormField>
        </>
    );
}
