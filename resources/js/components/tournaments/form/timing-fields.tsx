import { DatePicker } from '@/components/date-picker';
import { FormField } from '@/components/members/form/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import type { TournamentFormState } from './use-tournament-form';

export function TimingFields({
    form: { data, setData, errors },
}: {
    form: TournamentFormState;
}) {
    const { t } = useTranslation();

    return (
        <>
            <FormField
                label={t('Venue')}
                htmlFor="venue"
                wide
                error={errors.venue}
            >
                <Input
                    id="venue"
                    value={data.venue}
                    onChange={(event) => setData('venue', event.target.value)}
                    maxLength={255}
                />
            </FormField>
            <FormField
                label={t('Date from')}
                htmlFor="date_from"
                error={errors.date_from}
            >
                <DatePicker
                    id="date_from"
                    value={data.date_from}
                    onChange={(value) => setData('date_from', value)}
                />
            </FormField>
            <FormField
                label={t('Date to')}
                htmlFor="date_to"
                error={errors.date_to}
            >
                <DatePicker
                    id="date_to"
                    value={data.date_to}
                    onChange={(value) => setData('date_to', value)}
                />
            </FormField>
            <FormField
                label={t('Raw date text')}
                htmlFor="raw_date_text"
                wide
                error={errors.raw_date_text}
            >
                <Textarea
                    id="raw_date_text"
                    value={data.raw_date_text}
                    onChange={(event) =>
                        setData('raw_date_text', event.target.value)
                    }
                    maxLength={500}
                    rows={2}
                />
            </FormField>
        </>
    );
}
