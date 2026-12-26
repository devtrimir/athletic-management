import { DatePicker } from '@/components/date-picker';
import { FormField } from '@/components/members/form/form-field';
import { useTranslation } from '@/hooks/use-translation';
import { TimeField } from './time-field';
import type { AssignmentFormState } from './use-assignment-form';

export function ScheduleFields({
    form: { data, errors, setField },
    datesLocked,
}: {
    form: AssignmentFormState;
    /** The server rejects new dates once attendance has been posted. */
    datesLocked: boolean;
}) {
    const { t } = useTranslation();

    return (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {datesLocked && (
                <p className="col-span-full text-xs text-muted-foreground">
                    {t(
                        'Assignment dates cannot be modified after attendance has been posted.',
                    )}
                </p>
            )}

            <FormField
                label={t('Start date')}
                htmlFor="start_date"
                required
                error={errors.start_date}
            >
                <DatePicker
                    id="start_date"
                    value={data.start_date}
                    onChange={(value) => setField('start_date', value)}
                    disabled={datesLocked}
                    placeholder={t('Select start date')}
                />
            </FormField>
            <FormField
                label={t('End date')}
                htmlFor="end_date"
                required
                error={errors.end_date}
            >
                <DatePicker
                    id="end_date"
                    value={data.end_date}
                    onChange={(value) => setField('end_date', value)}
                    minDate={data.start_date}
                    disabled={datesLocked}
                    placeholder={t('Select end date')}
                />
            </FormField>

            <TimeField
                id="training_start_time"
                label={t('Start time')}
                value={data.training_start_time}
                onChange={(value) => setField('training_start_time', value)}
                error={errors.training_start_time}
            />
            <TimeField
                id="training_end_time"
                label={t('End time')}
                value={data.training_end_time}
                onChange={(value) => setField('training_end_time', value)}
                error={errors.training_end_time}
            />
        </div>
    );
}
