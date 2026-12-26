import { useState } from 'react';
import { DatePicker } from '@/components/date-picker';
import { FormField } from '@/components/members/form/form-field';
import { useTranslation } from '@/hooks/use-translation';
import { todayIsoDate } from '@/lib/dates';

/** Coaches can report only for today, so the date is shown but cannot be changed. */
export function TodayField({ name, error }: { name: string; error?: string }) {
    const { t } = useTranslation();
    const [date, setDate] = useState(todayIsoDate);

    return (
        <FormField label={t('Date')} htmlFor={name} error={error}>
            <input type="hidden" name={name} value={date} />
            <DatePicker
                id={name}
                value={date}
                onChange={setDate}
                disabled
                placeholder={t('Select date')}
                className="min-w-0"
            />
        </FormField>
    );
}
