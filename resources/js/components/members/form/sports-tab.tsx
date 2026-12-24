import { Combobox } from '@/components/combobox';
import { DatePicker } from '@/components/date-picker';
import type { ConnectedTeamInfo } from '@/components/members/remove-member-sport-dialog';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { FormField } from './form-field';
import { playerCategoryItems, playerLevelItems } from './options';
import { PlayableSportsField } from './playable-sports-field';
import type { MemberForm } from './use-member-form';

export function SportsTab({
    memberForm,
    activeTeams,
}: {
    memberForm: MemberForm;
    activeTeams: ConnectedTeamInfo[];
}) {
    const { t } = useTranslation();
    const { data, setData, errors } = memberForm;

    return (
        <>
            <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                    label={t('Category')}
                    htmlFor="player_category"
                    required
                    error={errors.player_category}
                >
                    <Combobox
                        id="player_category"
                        value={data.player_category}
                        onValueChange={(value) =>
                            setData('player_category', value)
                        }
                        items={playerCategoryItems(t)}
                        placeholder={t('Select category')}
                        searchPlaceholder={t('Search categories…')}
                    />
                </FormField>
                <FormField
                    label={t('Level')}
                    htmlFor="player_level"
                    required
                    error={errors.player_level}
                >
                    <Combobox
                        id="player_level"
                        value={data.player_level}
                        onValueChange={(value) =>
                            setData('player_level', value)
                        }
                        items={playerLevelItems(t)}
                        placeholder={t('Select level')}
                        searchPlaceholder={t('Search levels…')}
                    />
                </FormField>
            </div>

            <PlayableSportsField
                memberForm={memberForm}
                activeTeams={activeTeams}
            />

            <div className="grid gap-5 sm:grid-cols-1">
                <FormField
                    label={t('Team since')}
                    htmlFor="team_since"
                    error={errors.team_since}
                >
                    <DatePicker
                        id="team_since"
                        value={data.team_since}
                        onChange={(value) => setData('team_since', value)}
                    />
                </FormField>
            </div>

            <FormField
                label={t('Other notes')}
                htmlFor="other_notes"
                error={errors.other_notes}
            >
                <Textarea
                    id="other_notes"
                    value={data.other_notes}
                    onChange={(e) => setData('other_notes', e.target.value)}
                    rows={4}
                />
            </FormField>
        </>
    );
}
