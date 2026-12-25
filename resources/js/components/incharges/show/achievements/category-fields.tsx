import { FormField } from '@/components/members/form/form-field';
import { FieldRow } from '@/components/shared/achievements/achievement-dialog';
import { OptionSelect } from '@/components/shared/achievements/option-select';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import type { InchargeAchievementForm } from './use-incharge-achievement-form';

const GENDER_CLASSES = ['M', 'F', 'MIXED', 'OPEN'].map((value) => ({
    value,
    label: value,
}));

/** Fields that only the achievements of an in-charge have. */
export function CategoryFields({
    form: { data, errors, setField },
}: {
    form: InchargeAchievementForm;
}) {
    const { t } = useTranslation();

    return (
        <FieldRow>
            <FormField label={t('Gender class')} error={errors.gender_class}>
                <OptionSelect
                    value={data.gender_class}
                    options={GENDER_CLASSES}
                    optional
                    onChange={(value) => setField('gender_class', value)}
                />
            </FormField>
            <FormField
                label={t('Weight category')}
                error={errors.weight_category}
            >
                <Input
                    value={data.weight_category}
                    onChange={(event) =>
                        setField('weight_category', event.target.value)
                    }
                    maxLength={100}
                />
            </FormField>
            <FormField label={t('Discipline')} error={errors.discipline}>
                <Input
                    value={data.discipline}
                    onChange={(event) =>
                        setField('discipline', event.target.value)
                    }
                    maxLength={255}
                />
            </FormField>
        </FieldRow>
    );
}
