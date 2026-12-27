import { Combobox } from '@/components/combobox';
import { DatePicker } from '@/components/date-picker';
import { genderItems, namedItems } from '@/components/members/form/options';
import { FormField } from '@/components/shared/form-field';
import { SelectField } from '@/components/shared/select-field';
import { LongTextField, TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';
import type { ExternalCoachFormOptions } from './types';
import type { ExternalCoachFormState } from './use-external-coach-form';

/**
 * Accepts what the server accepts: spaces and dashes between the digits are
 * fine. The dash in the brackets needs its backslash, or browsers ignore the
 * whole pattern.
 */
const MOBILE_PATTERN =
    '\\s*(?:\\+?91[\\-\\s]*|0)?[6-9](?:[\\-\\s]*[0-9]){9}\\s*';

export function IdentityFields({ form }: { form: ExternalCoachFormState }) {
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
            <SelectField
                form={form}
                name="gender"
                label={t('Gender')}
                placeholder={t('Select gender')}
                options={genderItems(t)}
            />
            <FormField
                label={t('Date of birth')}
                htmlFor="date_of_birth"
                error={form.errors.date_of_birth}
            >
                <DatePicker
                    id="date_of_birth"
                    value={form.data.date_of_birth}
                    onChange={(value) => form.setData('date_of_birth', value)}
                />
            </FormField>
        </>
    );
}

/** The email and password are also the login of the coach. */
export function ContactFields({
    form,
    districts,
    isNew,
}: {
    form: ExternalCoachFormState;
    districts: ExternalCoachFormOptions['districts'];
    /** A new coach needs a password. */
    isNew: boolean;
}) {
    const { t } = useTranslation();

    return (
        <>
            <TextField
                form={form}
                name="email"
                label={t('Email')}
                type="email"
                wide
                required
            />
            <TextField
                form={form}
                name="password"
                label={t('Password')}
                type="password"
                required={isNew}
                help={
                    isNew
                        ? undefined
                        : t('Leave blank to keep the current password.')
                }
            />
            <TextField
                form={form}
                name="phone"
                label={t('Phone')}
                type="tel"
                inputMode="tel"
                pattern={MOBILE_PATTERN}
                title={t('Enter a valid Indian mobile number.')}
                placeholder={t('10-digit Indian mobile number')}
                help={t(
                    'Use a 10-digit Indian mobile number, with optional +91.',
                )}
            />
            <TextField
                form={form}
                name="emergency_contact"
                label={t('Emergency contact')}
                maxLength={50}
            />
            <TextField form={form} name="city" label={t('City')} />
            <FormField
                label={t('District')}
                htmlFor="district_id"
                error={form.errors.district_id}
            >
                <Combobox
                    id="district_id"
                    value={form.data.district_id}
                    onValueChange={(value) =>
                        form.setData('district_id', value)
                    }
                    items={namedItems(districts)}
                    placeholder={t('Select district')}
                    searchPlaceholder={t('Search districts…')}
                />
            </FormField>
            <LongTextField
                form={form}
                name="address"
                label={t('Address')}
                wide
            />
        </>
    );
}
