import { FormField } from '@/components/members/form/form-field';
import { OptionSelect } from '@/components/shared/achievements/option-select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { yearOptions } from '../year-options';
import type { CalendarFormState } from './use-calendar-form';

export function CompetitionFields({
    form,
    years,
}: {
    form: CalendarFormState;
    years: (string | number)[];
}) {
    const { t } = useTranslation();
    const { data, errors, setField } = form;

    return (
        <>
            <FormField
                label={t('Year')}
                htmlFor="year"
                required
                error={errors.year}
            >
                <OptionSelect
                    id="year"
                    className="w-full"
                    value={data.year}
                    options={yearOptions(years)}
                    required
                    onChange={(year) => setField('year', year)}
                />
            </FormField>
            <FormField
                label={t('Competition name')}
                htmlFor="competition_name"
                required
                wide
                error={errors.competition_name}
            >
                <Input
                    id="competition_name"
                    value={data.competition_name}
                    onChange={(event) =>
                        setField('competition_name', event.target.value)
                    }
                    required
                />
            </FormField>
            <MonthField
                form={form}
                name="proposed_month"
                label={t('Inter-unit / District competition month')}
            />
            <MonthField
                form={form}
                name="proposed_month_annual"
                label={t('UP Police annual competition month')}
            />
            <FormField
                label={t('Proposed venue')}
                htmlFor="proposed_venue"
                required
                wide
                error={errors.proposed_venue}
            >
                <Textarea
                    id="proposed_venue"
                    rows={2}
                    value={data.proposed_venue}
                    onChange={(event) =>
                        setField('proposed_venue', event.target.value)
                    }
                    required
                />
            </FormField>
        </>
    );
}

/** Free text such as "January, First week". The server needs at least one of the two months. */
function MonthField({
    form: { data, errors, setField },
    name,
    label,
}: {
    form: CalendarFormState;
    name: 'proposed_month' | 'proposed_month_annual';
    label: string;
}) {
    const { t } = useTranslation();

    return (
        <FormField
            label={label}
            htmlFor={name}
            required
            wide
            error={errors[name]}
        >
            <Input
                id={name}
                value={data[name]}
                onChange={(event) => setField(name, event.target.value)}
                placeholder={t('Example: January, First week')}
            />
        </FormField>
    );
}
