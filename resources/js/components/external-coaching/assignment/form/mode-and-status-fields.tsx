import { FormField } from '@/components/shared/form-field';
import { OptionSelect } from '@/components/shared/option-select';
import { LongTextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';
import {
    attendanceModeHint,
    attendanceModeLabel,
} from '@/lib/external-coaching';
import { translateValue } from '@/lib/translate-value';
import type { AssignmentFormOptions } from './types';
import type { AssignmentFormState } from './use-assignment-form';

export function ModeAndStatusFields({
    form,
    options: { attendanceModes, statuses },
}: {
    form: AssignmentFormState;
    options: AssignmentFormOptions;
}) {
    const { t } = useTranslation();
    const { data, errors, setField } = form;

    return (
        <>
            <FormField
                label={t('Attendance mode')}
                htmlFor="attendance_mode"
                wide
                error={errors.attendance_mode}
            >
                <OptionSelect
                    id="attendance_mode"
                    className="w-full"
                    value={data.attendance_mode}
                    options={attendanceModes.map((mode) => ({
                        value: mode,
                        label: attendanceModeLabel(mode, t),
                    }))}
                    required
                    onChange={(value) => setField('attendance_mode', value)}
                />
                <p className="text-xs text-muted-foreground">
                    {attendanceModeHint(data.attendance_mode, t)}
                </p>
            </FormField>
            <FormField
                label={t('Status')}
                htmlFor="status"
                error={errors.status}
            >
                <OptionSelect
                    id="status"
                    className="w-full"
                    value={data.status}
                    options={statuses.map((status) => ({
                        value: status,
                        label: translateValue(status, t),
                    }))}
                    required
                    onChange={(value) => setField('status', value)}
                />
            </FormField>
            {data.status === 'cancelled' && (
                <LongTextField
                    form={form}
                    name="cancellation_reason"
                    label={t('Cancellation reason')}
                    wide
                />
            )}
            {data.status === 'completed' && (
                <LongTextField
                    form={form}
                    name="completion_remarks"
                    label={t('Completion remarks')}
                    wide
                />
            )}
        </>
    );
}
