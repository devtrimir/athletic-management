import { FormField } from '@/components/members/form/form-field';
import { OptionSelect } from '@/components/shared/achievements/option-select';
import { LongTextField, TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';
import { translateValue } from '@/lib/external-coaching';
import type { VenueFormState } from './use-venue-form';

/** The database keeps seven decimals; the browser refuses more than the step allows. */
const COORDINATE_STEP = '0.0000001';

export function VenueFields({
    form,
    statuses,
}: {
    form: VenueFormState;
    statuses: string[];
}) {
    const { t } = useTranslation();

    return (
        <>
            <TextField
                form={form}
                name="name"
                label={t('Name')}
                wide
                required
            />
            <TextField form={form} name="code" label={t('Code')} />
            <LongTextField
                form={form}
                name="address"
                label={t('Address')}
                wide
            />
            <TextField form={form} name="city" label={t('City')} />
            <TextField form={form} name="state" label={t('State')} />
            <TextField
                form={form}
                name="latitude"
                label={t('Latitude')}
                type="number"
                step={COORDINATE_STEP}
            />
            <TextField
                form={form}
                name="longitude"
                label={t('Longitude')}
                type="number"
                step={COORDINATE_STEP}
            />
            <TextField
                form={form}
                name="allowed_radius_meters"
                label={t('Allowed radius (meters)')}
                type="number"
                min="1"
                max="10000"
                required
            />
            <FormField
                label={t('Status')}
                htmlFor="status"
                error={form.errors.status}
            >
                <OptionSelect
                    id="status"
                    className="w-full"
                    value={form.data.status}
                    options={statuses.map((status) => ({
                        value: status,
                        label: translateValue(status, t),
                    }))}
                    required
                    onChange={(status) => form.setData('status', status)}
                />
            </FormField>
            <LongTextField
                form={form}
                name="remarks"
                label={t('Remarks')}
                wide
            />
        </>
    );
}
