import { DatePicker } from '@/components/date-picker';
import { FormField } from '@/components/members/form/form-field';
import { useTranslation } from '@/hooks/use-translation';

/** Coaches can report only for today, so the date is shown but cannot be changed. */
export function TodayField({
    name,
    today,
    error,
}: {
    name: string;
    /** From useToday. */
    today: string;
    error?: string;
}) {
    const { t } = useTranslation();

    return (
        <FormField label={t('Date')} htmlFor={name} error={error}>
            <input type="hidden" name={name} value={today} />
            <DatePicker
                id={name}
                value={today}
                onChange={() => {}}
                disabled
                placeholder={t('Select date')}
                className="min-w-0"
            />
        </FormField>
    );
}
