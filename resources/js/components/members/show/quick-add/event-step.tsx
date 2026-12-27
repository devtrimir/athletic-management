import { Combobox } from '@/components/combobox';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { StepError } from './step-error';
import type { QuickAddAchievementForm } from './types';
import type { QuickAddAchievement } from './use-quick-add-achievement';

export function EventStep({ quickAdd }: { quickAdd: QuickAddAchievement }) {
    const { t } = useTranslation();
    const {
        form,
        setField,
        getError,
        selectedTournament,
        selectedEvent,
        selectedTeamAchievement,
    } = quickAdd;

    return (
        <div className="rounded-md border p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm font-semibold">
                        {t('Step 2: Sport, event and team')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {t(
                            'Pick tournament sport, reuse an event if found, or type a new event.',
                        )}
                    </p>
                </div>
                <Badge variant="outline">{t('Participation')}</Badge>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <Label>{t('Tournament sport')}</Label>
                    <Combobox
                        value={form.sport_id}
                        onValueChange={(value) => {
                            setField('sport_id', value);
                            setField('event_sport_id', value);
                            setField('event_id', '');
                        }}
                        items={quickAdd.sports}
                        placeholder={t('Select sport')}
                        searchPlaceholder={t('Search sports')}
                        emptyMessage={t('No sports found')}
                    />
                    {selectedTournament?.sports.length ? (
                        <p className="text-xs text-muted-foreground">
                            {t(
                                'Attached sports are listed first; other sports will be added to this tournament on save.',
                            )}
                        </p>
                    ) : null}
                    <StepError message={getError('event_sport_id')} />
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Existing event')}</Label>
                    <Combobox
                        value={form.event_id}
                        onValueChange={(value) => {
                            setField('event_id', value);
                        }}
                        items={quickAdd.events}
                        placeholder={t('Select existing event')}
                        searchPlaceholder={t('Search events')}
                        emptyMessage={t(
                            'No matching event. Type new event below.',
                        )}
                        disabled={!form.tournament_id}
                    />
                    {selectedEvent?.event_type === 'team' &&
                    (selectedEvent.team_achievements ?? []).length > 0 ? (
                        <p className="text-xs text-muted-foreground">
                            {selectedTeamAchievement
                                ? t(
                                      'Team medal already exists for this event; team, medal and position are reused for this member participation.',
                                  )
                                : t(
                                      'Team medals already exist for this event. Select a team to reuse its medal and position.',
                                  )}
                        </p>
                    ) : null}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                    <Label>{t('Event name')}</Label>
                    <Input
                        value={form.event_name}
                        onChange={(e) => {
                            setField('event_id', '');
                            setField('event_name', e.target.value);
                        }}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Event type')}</Label>
                    <Combobox
                        value={form.event_type}
                        onValueChange={(value) => {
                            setField(
                                'event_type',
                                value as QuickAddAchievementForm['event_type'],
                            );
                        }}
                        items={[
                            {
                                value: 'individual',
                                label: t('Individual'),
                            },
                            {
                                value: 'team',
                                label: t('Team'),
                            },
                        ]}
                        placeholder={t('Select type')}
                        searchPlaceholder={t('Search type')}
                        emptyMessage={t('No types found')}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Gender class')}</Label>
                    <Combobox
                        value={form.gender_class}
                        onValueChange={(value) => {
                            setField(
                                'gender_class',
                                value as QuickAddAchievementForm['gender_class'],
                            );
                        }}
                        items={[
                            { value: 'OPEN', label: t('Open') },
                            { value: 'M', label: t('Male') },
                            { value: 'F', label: t('Female') },
                            {
                                value: 'MIXED',
                                label: t('Mixed'),
                            },
                        ]}
                        placeholder={t('Select class')}
                        searchPlaceholder={t('Search class')}
                        emptyMessage={t('No class found')}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Discipline')}</Label>
                    <Input
                        value={form.discipline}
                        onChange={(e) => {
                            setField('discipline', e.target.value);
                        }}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Weight category')}</Label>
                    <Input
                        value={form.weight_category}
                        onChange={(e) => {
                            setField('weight_category', e.target.value);
                        }}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Participants required')}</Label>
                    <Input
                        type="number"
                        value={form.participants_required}
                        min={1}
                        onChange={(e) => {
                            setField('participants_required', e.target.value);
                        }}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label>{t('Team')}</Label>
                    <Combobox
                        value={form.team_id}
                        onValueChange={(value) => {
                            setField('team_id', value);
                        }}
                        items={quickAdd.teams}
                        placeholder={t('Select team')}
                        searchPlaceholder={t('Search teams')}
                        emptyMessage={t('No teams found')}
                    />
                    <StepError message={getError('team_id')} />
                </div>
            </div>
        </div>
    );
}
