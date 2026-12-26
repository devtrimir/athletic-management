import { FormField } from '@/components/members/form/form-field';
import { SelectField } from '@/components/shared/select-field';
import { useTranslation } from '@/hooks/use-translation';
import { toOptions } from './to-options';
import type { LocationType, TeamFormOptions } from './types';
import type { TeamFormState } from './use-team-form';

const LOCATION_TYPE_OPTIONS = [
    { value: 'unit', label: 'Create team for Unit' },
    { value: 'district', label: 'Create team for District' },
];

/** The unit of the team, and the district that comes with it. */
function UnitFields({
    form,
    units,
    districts,
}: { form: TeamFormState } & Pick<TeamFormOptions, 'units' | 'districts'>) {
    const { t } = useTranslation();
    const unit = units.find((unit) => String(unit.id) === form.data.unit_id);
    const district = districts.find(({ id }) => id === unit?.district_id);

    return (
        <>
            <SelectField
                form={form}
                name="unit_id"
                label={t('Unit')}
                options={toOptions(units)}
                placeholder={t('Select unit')}
                wide
                required
                onChange={form.changeUnit}
            />
            <FormField label={t('District')} wide>
                <div className="rounded-lg border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                    {district?.name ??
                        t('District will be derived from the selected unit.')}
                </div>
            </FormField>
        </>
    );
}

export function LocationFields({
    form,
    units,
    districts,
}: { form: TeamFormState } & Pick<TeamFormOptions, 'units' | 'districts'>) {
    const { t } = useTranslation();

    return (
        <>
            <SelectField
                form={form}
                name="location_type"
                label={t('Team Location')}
                options={LOCATION_TYPE_OPTIONS}
                wide
                required
                onChange={(value) =>
                    form.changeLocationType(value as LocationType)
                }
            />
            {form.data.location_type === 'unit' ? (
                <UnitFields form={form} units={units} districts={districts} />
            ) : (
                <SelectField
                    form={form}
                    name="district_id"
                    label={t('District')}
                    options={toOptions(districts)}
                    placeholder={t('Select district')}
                    wide
                />
            )}
        </>
    );
}
