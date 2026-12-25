import { Combobox } from '@/components/combobox';
import { DatePicker } from '@/components/date-picker';
import { FormField } from '@/components/members/form/form-field';
import { bloodGroupItems } from '@/components/members/form/options';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { genderLabel } from '@/lib/coach';
import type { CoachFormState } from './coach-form';
import type { CoachFormOptions } from './types';

export function ContactFields({
    form: { data, setData, errors },
}: {
    form: CoachFormState;
}) {
    const { t } = useTranslation();

    return (
        <div className="grid gap-5 sm:grid-cols-2">
            <FormField
                label={t('Mobile')}
                htmlFor="mobile"
                error={errors.mobile}
            >
                <Input
                    id="mobile"
                    value={data.mobile}
                    onChange={(event) => setData('mobile', event.target.value)}
                    maxLength={20}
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
        </div>
    );
}

function OptionSelect({
    id,
    value,
    placeholder,
    options,
    onChange,
}: {
    id: string;
    value: string;
    placeholder: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
}) {
    return (
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger id={id} className="w-full">
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

export function ProfileFields({
    form: { data, setData, errors },
    options,
}: {
    form: CoachFormState;
    options: CoachFormOptions;
}) {
    const { t } = useTranslation();

    return (
        <>
            <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                    label={t('Email')}
                    htmlFor="email"
                    error={errors.email}
                >
                    <Input
                        id="email"
                        value={data.email}
                        onChange={(event) =>
                            setData('email', event.target.value)
                        }
                        maxLength={255}
                        type="email"
                    />
                </FormField>
                <FormField
                    label={t('Status')}
                    htmlFor="coach_status"
                    error={errors.coach_status}
                >
                    <OptionSelect
                        id="coach_status"
                        value={data.coach_status}
                        placeholder={t('Select status')}
                        options={options.coachStatuses.map((status) => ({
                            value: status,
                            label: t(status),
                        }))}
                        onChange={(value) => setData('coach_status', value)}
                    />
                </FormField>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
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
            </div>
            <FormField
                label={t('Address')}
                htmlFor="address"
                error={errors.address}
            >
                <Textarea
                    id="address"
                    value={data.address}
                    onChange={(event) => setData('address', event.target.value)}
                    rows={3}
                />
            </FormField>
            <FormField label={t('Bio')} htmlFor="bio" error={errors.bio}>
                <Textarea
                    id="bio"
                    value={data.bio}
                    onChange={(event) => setData('bio', event.target.value)}
                    rows={3}
                />
            </FormField>
        </>
    );
}
