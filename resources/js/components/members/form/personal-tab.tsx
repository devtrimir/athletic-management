import { Combobox } from '@/components/combobox';
import { DatePicker } from '@/components/date-picker';
import { FormField } from '@/components/shared/form-field';
import { FormGrid } from '@/components/shared/form-grid';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { bloodGroupItems, genderItems } from './options';
import type { MemberForm } from './use-member-form';

export function PersonalTab({ memberForm }: { memberForm: MemberForm }) {
    const { t } = useTranslation();
    const { data, setData, errors } = memberForm;

    return (
        <>
            <FormGrid>
                <FormField
                    label={t('Name')}
                    htmlFor="full_name"
                    wide
                    required
                    error={errors.full_name}
                >
                    <Input
                        id="full_name"
                        value={data.full_name}
                        onChange={(e) => setData('full_name', e.target.value)}
                        maxLength={255}
                        required
                    />
                </FormField>
                <FormField
                    label={t('English name')}
                    htmlFor="full_name_normalized"
                    wide
                    error={errors.full_name_normalized}
                >
                    <Input
                        id="full_name_normalized"
                        value={data.full_name_normalized}
                        onChange={(e) =>
                            setData('full_name_normalized', e.target.value)
                        }
                        maxLength={255}
                        placeholder={t('Optional')}
                    />
                </FormField>
                <FormField
                    label={t("Father's name")}
                    htmlFor="father_name"
                    wide
                    error={errors.father_name}
                >
                    <Input
                        id="father_name"
                        value={data.father_name}
                        onChange={(e) => setData('father_name', e.target.value)}
                        maxLength={255}
                    />
                </FormField>
                <FormField
                    label={t('Gender')}
                    htmlFor="gender"
                    required
                    error={errors.gender}
                >
                    <Combobox
                        id="gender"
                        value={data.gender}
                        onValueChange={(value) => setData('gender', value)}
                        items={genderItems(t)}
                        placeholder={t('Select gender')}
                        searchPlaceholder={t('Search gender…')}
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
                    htmlFor="dob"
                    error={errors.dob}
                >
                    <DatePicker
                        id="dob"
                        value={data.dob}
                        onChange={(value) => setData('dob', value)}
                    />
                </FormField>
                <FormField
                    label={t('Mobile')}
                    htmlFor="mobile"
                    error={errors.mobile}
                >
                    <Input
                        id="mobile"
                        value={data.mobile}
                        onChange={(e) => setData('mobile', e.target.value)}
                        maxLength={20}
                    />
                </FormField>
                <FormField
                    label={t('Email')}
                    htmlFor="email"
                    wide
                    error={errors.email}
                >
                    <Input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        maxLength={255}
                    />
                </FormField>
                <FormField
                    label={t('Caste')}
                    htmlFor="caste"
                    wide
                    error={errors.caste}
                >
                    <Input
                        id="caste"
                        value={data.caste}
                        onChange={(e) => setData('caste', e.target.value)}
                        maxLength={100}
                    />
                </FormField>
            </FormGrid>

            <FormField
                label={t('Home address')}
                htmlFor="home_address"
                error={errors.home_address}
            >
                <Textarea
                    id="home_address"
                    value={data.home_address}
                    onChange={(e) => setData('home_address', e.target.value)}
                    rows={3}
                />
            </FormField>
        </>
    );
}
