import { FormField } from '@/components/members/form/form-field';
import { SportsMultiSelect } from '@/components/sports-multi-select';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import type { TournamentFormOptions } from './types';
import type { TournamentFormState } from './use-tournament-form';

/** Picks the sports. The picker shows only two names, so all of them are listed below it. */
export function SportsField({
    form: { data, setData, errors },
    sports,
}: {
    form: TournamentFormState;
    sports: TournamentFormOptions['sports'];
}) {
    const { t } = useTranslation();
    const selectedSports = sports.filter(({ id }) =>
        data.sport_ids.includes(String(id)),
    );

    return (
        <FormField
            label={t('Sports')}
            htmlFor="sport_ids"
            required
            wide
            error={errors.sport_ids}
        >
            <SportsMultiSelect
                id="sport_ids"
                value={data.sport_ids}
                onValueChange={(value) => setData('sport_ids', value)}
                sports={sports}
                placeholder={t('Select sports')}
            />
            {selectedSports.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {selectedSports.map(({ id, name }) => (
                        <Badge key={id} variant="secondary">
                            {name}
                        </Badge>
                    ))}
                </div>
            )}
        </FormField>
    );
}
