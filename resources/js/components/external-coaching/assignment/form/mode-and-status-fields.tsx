import { FormField } from '@/components/members/form/form-field';
import { OptionSelect } from '@/components/shared/achievements/option-select';
import { useTranslation } from '@/hooks/use-translation';
import {
    attendanceModeHint,
    attendanceModeLabel,
    translateValue,
} from '@/lib/external-coaching';
import type { AssignmentFormOptions } from './types';
import type { AssignmentFormState } from './use-assignment-form';

export function ModeAndStatusFields({
    form: { data, errors, setField },
    options: { attendanceModes, statuses },
}: {
    form: AssignmentFormState;
    options: AssignmentFormOptions;
}) {
    const { t } = useTranslation();

    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <FormField
                label={t('Attendance mode')}
                htmlFor="attendance_mode"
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
        </div>
    );
}
