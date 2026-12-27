import { Combobox } from '@/components/combobox';
import { DatePicker } from '@/components/date-picker';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { SessionField } from './session-field';
import { StepError } from './step-error';
import type { QuickAddOptions } from './types';
import type { QuickAddAchievement } from './use-quick-add-achievement';

export function TournamentStep({
    quickAdd,
    options,
}: {
    quickAdd: QuickAddAchievement;
    options: QuickAddOptions;
}) {
    const { t } = useTranslation();
    const { sessions, tiers, gameLevels } = options;
    const {
        form,
        setField,
        getError,
        selectedTournament,
        canSelectTournament,
    } = quickAdd;

    return (
        <div className="rounded-md border p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm font-semibold">
                        {t('Step 1: Tournament context')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {t(
                            'Choose session, tier, then select an existing tournament or type a new one.',
                        )}
                    </p>
                </div>
                <Badge variant="outline">{t('Context')}</Badge>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <SessionField quickAdd={quickAdd} sessions={sessions} />

                <div className="space-y-1.5">
                    <Label>{t('Allow inactive / backfill entry')}</Label>
                    <div className="flex items-center gap-2">
                        <Checkbox
                            id="allow-inactive-member"
                            checked={form.allow_inactive_member === '1'}
                            onCheckedChange={(checked) => {
                                setField(
                                    'allow_inactive_member',
                                    checked ? '1' : '',
                                );
                            }}
                        />
                        <Label
                            htmlFor="allow-inactive-member"
                            className="cursor-pointer text-sm"
                        >
                            {t(
                                'Allow inactive member or historical roster entries',
                            )}
                        </Label>
                    </div>
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Tier')}</Label>
                    <Combobox
                        value={form.tier_id}
                        onValueChange={(value) => {
                            setField('tier_id', value);
                            setField('tournament_id', '');
                            setField('event_id', '');
                        }}
                        items={tiers.map((tier) => ({
                            value: String(tier.id),
                            label: tier.code,
                        }))}
                        placeholder={t('Select tier')}
                        searchPlaceholder={t('Search tiers')}
                        emptyMessage={t('No tiers found')}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Game level')}</Label>
                    <Combobox
                        value={form.game_level_id}
                        onValueChange={(value) =>
                            setField('game_level_id', value)
                        }
                        disabled={selectedTournament?.game_level_id != null}
                        items={gameLevels.map((level) => ({
                            value: String(level.id),
                            label: level.label,
                            description: level.description ?? undefined,
                        }))}
                        placeholder={t('Select game level')}
                        searchPlaceholder={t('Search game levels…')}
                    />
                    <p className="text-xs text-muted-foreground">
                        {t(
                            'Decides the points for this result. Without one, no points are given until the tournament has a game level.',
                        )}
                    </p>
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Existing tournament')}</Label>
                    <Combobox
                        value={form.tournament_id}
                        onValueChange={(value) => {
                            setField('tournament_id', value);
                        }}
                        items={quickAdd.tournaments}
                        placeholder={
                            canSelectTournament
                                ? t('Select existing tournament')
                                : t('Select session and tier first')
                        }
                        searchPlaceholder={t('Search tournaments')}
                        emptyMessage={
                            canSelectTournament
                                ? t(
                                      'No matching tournament. Type new name below.',
                                  )
                                : t('Select session and tier first')
                        }
                        disabled={!canSelectTournament}
                    />
                    <StepError message={getError('tournament_id')} />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                    <Label>{t('Tournament name')}</Label>
                    <Input
                        value={form.tournament_name}
                        onChange={(e) => {
                            setField('tournament_id', '');
                            setField('tournament_name', e.target.value);
                        }}
                    />
                    <StepError message={getError('tournament_name')} />
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Venue')}</Label>
                    <Input
                        value={form.venue}
                        onChange={(e) => {
                            setField('venue', e.target.value);
                        }}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Event date from')}</Label>
                    <DatePicker
                        value={form.date_from}
                        onChange={(value) => {
                            setField('date_from', value);
                        }}
                        placeholder={t('Select date')}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Event date to')}</Label>
                    <DatePicker
                        value={form.date_to}
                        onChange={(value) => {
                            setField('date_to', value);
                        }}
                        placeholder={t('Select date')}
                    />
                </div>
            </div>
        </div>
    );
}
