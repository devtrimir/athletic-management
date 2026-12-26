import { FormField } from '@/components/members/form/form-field';
import { OptionMultiSelect } from '@/components/option-multi-select';
import { useTranslation } from '@/hooks/use-translation';
import type { ExternalCoachFormOptions } from './types';
import type { ExternalCoachFormState } from './use-external-coach-form';

function selectOptions(options: ExternalCoachFormOptions['sports']) {
    return options.map(({ id, name }) => ({ value: String(id), label: name }));
}

export function TrainingFields({
    form: { data, errors, setData },
    options: { sports, trainingVenues },
}: {
    form: ExternalCoachFormState;
    options: ExternalCoachFormOptions;
}) {
    const { t } = useTranslation();

    return (
        <>
            <FormField label={t('Sports')} wide error={errors.sport_ids}>
                <OptionMultiSelect
                    clearable
                    value={data.sport_ids}
                    onValueChange={(ids) => setData('sport_ids', ids)}
                    options={selectOptions(sports)}
                    placeholder={t('Select sports')}
                    className="w-full"
                />
            </FormField>
            <FormField
                label={t('Training venues')}
                wide
                error={errors.training_venue_ids}
            >
                <OptionMultiSelect
                    clearable
                    value={data.training_venue_ids}
                    onValueChange={(ids) => setData('training_venue_ids', ids)}
                    options={selectOptions(trainingVenues)}
                    placeholder={t('Select venues')}
                    className="w-full"
                />
            </FormField>
        </>
    );
}
