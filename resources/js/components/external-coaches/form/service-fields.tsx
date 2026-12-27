import { FormField } from '@/components/shared/form-field';
import { OptionSelect } from '@/components/shared/option-select';
import { LongTextField, TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';
import type { ExternalCoachFormState } from './use-external-coach-form';

/** The server asks for a reason when a coach gets one of these. */
const STATUSES_WITH_REASON = ['suspended', 'blacklisted'];

export function ServiceFields({
    form,
    statuses,
    savedStatus,
}: {
    form: ExternalCoachFormState;
    statuses: string[];
    /** Left out for a new coach. */
    savedStatus?: string;
}) {
    const { t } = useTranslation();
    const { status } = form.data;

    return (
        <>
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
            <LongTextField
                form={form}
                name="certification_details"
                label={t('Certifications')}
                wide
            />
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
