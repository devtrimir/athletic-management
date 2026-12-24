import { Combobox } from '@/components/combobox';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { StepError } from './step-error';
import type { QuickAddOptions } from './types';
import type { QuickAddAchievement } from './use-quick-add-achievement';

/** Picks an existing session, or describes one that is not in the list. */
export function SessionField({
    quickAdd,
    sessions,
}: {
    quickAdd: QuickAddAchievement;
    sessions: QuickAddOptions['sessions'];
}) {
    const { t } = useTranslation();
    const { form, setField, getError } = quickAdd;

    return (
        <div className="space-y-1.5">
            <Label>{t('Session')}</Label>
            <div className="flex items-center gap-2">
                <Checkbox
                    id="historical-session"
                    checked={form.is_historical_session === '1'}
                    onCheckedChange={(checked) => {
                        const next = checked ? '1' : '';

                        setField('is_historical_session', next);
                        setField('tournament_id', '');
                        setField('event_id', '');

                        if (checked) {
                            setField('session_id', '');
                        }
                    }}
                />
                <Label htmlFor="historical-session" className="cursor-pointer">
                    {t('Session is not in list / historical entry')}
                </Label>
            </div>
            {form.is_historical_session !== '1' ? (
                <>
                    <Combobox
                        value={form.session_id}
                        onValueChange={(value) => {
                            setField('session_id', value);
                            setField('tournament_id', '');
                            setField('event_id', '');
                        }}
                        items={sessions.map((session) => ({
                            value: String(session.id),
                            label: session.name,
                        }))}
                        placeholder={t('Select session')}
                        searchPlaceholder={t('Search sessions')}
                        emptyMessage={t('No sessions found')}
                    />
                    <StepError message={getError('session_id')} />
                </>
            ) : (
                <div className="space-y-1.5">
                    <Label>{t('Session name')}</Label>
                    <Input
                        value={form.session_name}
                        onChange={(e) => {
                            setField('session_name', e.target.value);
                            setField('tournament_id', '');
                            setField('event_id', '');
                        }}
                    />
                    <StepError message={getError('session_name')} />
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>{t('Start year')}</Label>
                            <Input
                                value={form.session_start_year}
                                onChange={(e) => {
                                    setField(
                                        'session_start_year',
                                        e.target.value,
                                    );
                                }}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label>{t('End year')}</Label>
                            <Input
                                value={form.session_end_year}
                                onChange={(e) => {
                                    setField(
                                        'session_end_year',
                                        e.target.value,
                                    );
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
