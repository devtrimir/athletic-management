import { FormField } from '@/components/members/form/form-field';
import { OptionSelect } from '@/components/shared/achievements/option-select';
import { LongTextField, TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';
import type { ExternalCoachFormState } from './use-external-coach-form';

/**
 * Accepts what the server accepts: spaces and dashes between the digits are
 * fine. The dash in the brackets needs its backslash, or browsers ignore the
 * whole pattern.
 */
const MOBILE_PATTERN =
    '\\s*(?:\\+?91[\\-\\s]*|0)?[6-9](?:[\\-\\s]*[0-9]){9}\\s*';

/** The server asks for a reason when a coach gets one of these. */
const STATUSES_WITH_REASON = ['suspended', 'blacklisted'];

export function ProfileFields({
    form,
    statuses,
    savedStatus,
}: {
    form: ExternalCoachFormState;
    statuses: string[];
    /** Left out for a new coach, who also needs a password. */
    savedStatus?: string;
}) {
    const { t } = useTranslation();
    const isNew = savedStatus === undefined;
    const { status } = form.data;

    return (
        <>
            <TextField
                form={form}
                name="name"
                label={t('Name')}
                wide
                required
            />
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
            <TextField form={form} name="city" label={t('City')} />
            <TextField
                form={form}
                name="experience_years"
                label={t('Experience years')}
                type="number"
                min="0"
                max="80"
            />
            <FormField
                label={t('Status')}
                htmlFor="status"
                error={form.errors.status}
            >
                <OptionSelect
                    id="status"
                    className="w-full"
                    value={status}
                    options={statuses.map((value) => ({
                        value,
                        label: value,
                    }))}
                    required
                    onChange={(value) => form.setData('status', value)}
                />
            </FormField>
            {/* The reason is stored with the change, so it is asked only for a new status. */}
            {status !== savedStatus && (
                <LongTextField
                    form={form}
                    name="status_reason"
                    label={t('Status reason')}
                    required={STATUSES_WITH_REASON.includes(status)}
                    wide
                />
            )}
            <LongTextField
                form={form}
                name="remarks"
                label={t('Remarks')}
                wide
            />
        </>
    );
}
