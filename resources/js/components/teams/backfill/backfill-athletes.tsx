import { X } from 'lucide-react';
import InputError from '@/components/input-error';
import { MemberPicker } from '@/components/member-picker';
import { FormField } from '@/components/members/form/form-field';
import type { RosterTeam } from '@/components/teams/show/types';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import type { Backfill } from './use-backfill';

function ChosenAthletes({ backfill }: { backfill: Backfill }) {
    const { t } = useTranslation();
    const { selected, remove } = backfill;

    if (selected.length === 0) {
        return null;
    }

    return (
        <div className="flex flex-wrap gap-2">
            {selected.map((athlete) => (
                <span
                    key={athlete.id}
                    className="inline-flex items-center gap-1 rounded-md border bg-muted px-2 py-1 text-xs"
                >
                    {athlete.full_name}
                    {athlete.pno && (
                        <span className="font-mono text-muted-foreground">
                            {athlete.pno}
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={() => remove(athlete)}
                        aria-label={t('Remove')}
                    >
                        <X className="h-3 w-3" />
                    </button>
                </span>
            ))}
        </div>
    );
}

function AthletePicker({
    backfill,
    team,
}: {
    backfill: Backfill;
    team: RosterTeam;
}) {
    const { t } = useTranslation();
    const { data, errors, add } = backfill;
    const extraFilters: Record<string, string> = {
        available_for_team_id: String(team.id),
        historical: '1',
    };

    if (data.session_id) {
        extraFilters.available_for_session_id = data.session_id;
    }

    return (
        <div className="grid gap-2">
            <Label htmlFor="backfill-member">{t('Find athletes')}</Label>
            <MemberPicker
                id="backfill-member"
                value={null}
                onChange={(athlete) => {
                    if (athlete) {
                        add(athlete);
                    }
                }}
                placeholder={
                    team.sport
                        ? t('Search :sport athletes…').replace(
                              ':sport',
                              team.sport.name,
                          )
                        : t('Search athletes…')
                }
                extraFilters={extraFilters}
            />
            <InputError message={errors.member_ids ?? errors['member_ids.0']} />
            <ChosenAthletes backfill={backfill} />
        </div>
    );
}

/** Two ways to name the athletes: search for them, or paste rows. */
export function BackfillAthletes({
    backfill,
    team,
}: {
    backfill: Backfill;
    team: RosterTeam;
}) {
    const { t } = useTranslation();
    const { data, errors, setField } = backfill;

    return (
        <div className="grid gap-4 md:grid-cols-2">
            <AthletePicker backfill={backfill} team={team} />
            <FormField
                label={t('Paste rows')}
                htmlFor="backfill-paste"
                error={errors.paste}
            >
                <Textarea
                    id="backfill-paste"
                    value={data.paste}
                    onChange={(event) => setField('paste', event.target.value)}
                    placeholder={t(
                        'PNO or member code, role, joined on, left on, reason',
                    )}
                    className="min-h-28"
                />
            </FormField>
        </div>
    );
}
