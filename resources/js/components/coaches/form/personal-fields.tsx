import type { ReactNode } from 'react';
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
import { useTranslation } from '@/hooks/use-translation';
import { genderLabel } from '@/lib/coach';
import type { CoachFormState } from './coach-form';
import type { CoachFormOptions } from './types';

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

export function IdentityFields({
    form: { data, setData, errors },
    options,
    isLinkedToPlayer,
    pnoNotice,
}: {
    form: CoachFormState;
    options: CoachFormOptions;
    isLinkedToPlayer: boolean;
    pnoNotice: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <>
            <FormField
                label={t('Name')}
                htmlFor="full_name"
                required
                wide
                error={errors.full_name}
            >
                <Input
                    id="full_name"
                    value={data.full_name}
                    onChange={(event) =>
                        setData('full_name', event.target.value)
                    }
                    maxLength={255}
                    required
                />
            </FormField>
            <FormField label={t('PNO')} htmlFor="pno" error={errors.pno}>
                <Input
                    id="pno"
                    value={data.pno}
                    onChange={(event) => setData('pno', event.target.value)}
                    maxLength={20}
                    readOnly={isLinkedToPlayer}
                    className="font-mono"
                />
                {isLinkedToPlayer && (
                    <p className="text-xs text-muted-foreground">
                        {t('PNO is locked to the linked player profile.')}
                    </p>
                )}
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
            {pnoNotice}
        </>
    );
}

export function PersonalFields({
    form: { data, setData, errors },
    options,
}: {
    form: CoachFormState;
    options: CoachFormOptions;
}) {
    const { t } = useTranslation();

    return (
        <>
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
                label={t('Email')}
                htmlFor="email"
                wide
                error={errors.email}
            >
                <Input
                    id="email"
                    value={data.email}
                    onChange={(event) => setData('email', event.target.value)}
                    maxLength={255}
                    type="email"
                />
            </FormField>
        </>
    );
}
