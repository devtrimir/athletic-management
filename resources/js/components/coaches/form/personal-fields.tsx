import { Combobox } from '@/components/combobox';
import { DatePicker } from '@/components/date-picker';
import { HomeDistrictField } from '@/components/members/form/home-district-field';
import { bloodGroupItems } from '@/components/members/form/options';
import { useHomeDistrictChoice } from '@/components/members/form/use-other-choice';
import { FormField } from '@/components/shared/form-field';
import { LongTextField, TextField } from '@/components/shared/text-fields';
import { useTranslation } from '@/hooks/use-translation';
import { genderLabel } from '@/lib/gender';
import type { CoachFormState } from './coach-form';
import { OptionSelect } from './option-select';
import type { CoachFormOptions } from './types';

type FieldsProps = { form: CoachFormState; options: CoachFormOptions };

export function IdentityFields({ form, options }: FieldsProps) {
    const { t } = useTranslation();
    const { data, setData, errors } = form;

    return (
        <>
            <TextField
                form={form}
                name="full_name"
                label={t('Name')}
                maxLength={255}
                wide
                required
            />
            <TextField
                form={form}
                name="full_name_en"
                label={t('English name')}
                maxLength={255}
                wide
            />
            <TextField
                form={form}
                name="father_name"
                label={t("Father's name")}
                maxLength={255}
                wide
            />
            <FormField
                label={t('Gender')}
                htmlFor="gender"
                error={errors.gender}
            >
                <OptionSelect
                    id="gender"
                    value={data.gender}
                    placeholder={t('Select gender')}
                    options={options.genders.map((gender) => ({
                        value: gender,
                        label: genderLabel(gender, t),
                    }))}
                    onChange={(value) => setData('gender', value)}
                />
            </FormField>
            <FormField
                label={t('Blood group')}
                htmlFor="blood_group"
                error={errors.blood_group}
            >
                <Combobox
                    id="blood_group"
                    value={data.blood_group}
                    onValueChange={(value) => setData('blood_group', value)}
                    items={bloodGroupItems}
                    placeholder={t('Select blood group')}
                    searchPlaceholder={t('Search blood groups…')}
                />
            </FormField>
            <FormField
                label={t('Date of birth')}
                htmlFor="date_of_birth"
                error={errors.date_of_birth}
            >
                <DatePicker
                    id="date_of_birth"
                    value={data.date_of_birth}
                    onChange={(value) => setData('date_of_birth', value)}
                />
            </FormField>
        </>
    );
}

export function ContactFields({ form, options }: FieldsProps) {
    const { t } = useTranslation();
    const homeDistrictChoice = useHomeDistrictChoice(
        form.data.home_district_id,
        form.data.other_home_district,
    );

    return (
        <>
            <TextField
                form={form}
                name="mobile"
                label={t('Mobile')}
                maxLength={20}
            />
            <TextField
                form={form}
                name="email"
                label={t('Email')}
                type="email"
                maxLength={255}
                wide
            />
            <HomeDistrictField
                districts={options.districts}
                choice={homeDistrictChoice}
                errors={form.errors}
                onChange={(districtId, otherDistrict) =>
                    form.setData((current) => ({
                        ...current,
                        home_district_id: districtId,
                        other_home_district: otherDistrict,
                    }))
                }
            />
            <LongTextField
                form={form}
                name="address"
                label={t('Address')}
                wide
            />
        </>
    );
}
