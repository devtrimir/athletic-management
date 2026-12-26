import type { ComponentProps } from 'react';
import { FormField } from '@/components/members/form/form-field';
import { OptionSelect } from '@/components/shared/achievements/option-select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import type { ExternalCoachFormData } from './types';
import type { ExternalCoachFormState } from './use-external-coach-form';

type TextFieldName = {
    [Name in keyof ExternalCoachFormData]: ExternalCoachFormData[Name] extends string
        ? Name
        : never;
}[keyof ExternalCoachFormData];

type TextFieldProps = {
    form: ExternalCoachFormState;
    name: TextFieldName;
    label: string;
    wide?: boolean;
};

const MOBILE_PATTERN = '(?:\\+91[-\\s]?|0)?[6-9][0-9]{9}';

export function ProfileFields({
    form,
    statuses,
    isNew,
}: {
    form: ExternalCoachFormState;
    statuses: string[];
    /** A new coach needs a password; for an existing one it can stay empty. */
    isNew: boolean;
}) {
    const { t } = useTranslation();

    return (
        <>
            <TextField
                form={form}
                name="name"
                label={t('Name')}
                wide
                required
            />
            <TextField
                form={form}
                name="email"
                label={t('Email')}
                type="email"
                wide
                required
            />
            <TextField
                form={form}
                name="phone"
                label={t('Phone')}
                type="tel"
                inputMode="tel"
                pattern={MOBILE_PATTERN}
                title={t('Enter a valid Indian mobile number.')}
                placeholder={t('10-digit Indian mobile number')}
                help={t(
                    'Use a 10-digit Indian mobile number, with optional +91.',
                )}
            />
            <TextField
                form={form}
                name="password"
                label={t('Password')}
                type="password"
                required={isNew}
                help={
                    isNew
                        ? undefined
                        : t('Leave blank to keep the current password.')
                }
            />
            <TextField form={form} name="city" label={t('City')} />
            <TextField
                form={form}
                name="experience_years"
                label={t('Experience years')}
                type="number"
                min="0"
                max="80"
            />
            <FormField
                label={t('Status')}
                htmlFor="status"
                error={form.errors.status}
            >
                <OptionSelect
                    id="status"
                    className="w-full"
                    value={form.data.status}
                    options={statuses.map((status) => ({
                        value: status,
                        label: status,
                    }))}
                    required
                    onChange={(status) => form.setData('status', status)}
                />
            </FormField>
            <LongTextField
                form={form}
                name="status_reason"
                label={t('Status reason')}
                wide
            />
            <LongTextField
                form={form}
                name="remarks"
                label={t('Remarks')}
                wide
            />
        </>
    );
}

function TextField({
    form,
    name,
    label,
    wide,
    help,
    ...input
}: TextFieldProps & { help?: string } & Omit<
        ComponentProps<typeof Input>,
        'form' | 'name'
    >) {
    return (
        <FormField
            label={label}
            htmlFor={name}
            required={input.required}
            wide={wide}
            error={form.errors[name]}
        >
            <Input
                {...input}
                id={name}
                value={form.data[name]}
                onChange={(event) => form.setData(name, event.target.value)}
            />
            {help && <p className="text-xs text-muted-foreground">{help}</p>}
        </FormField>
    );
}

function LongTextField({ form, name, label, wide }: TextFieldProps) {
    return (
        <FormField
            label={label}
            htmlFor={name}
            wide={wide}
            error={form.errors[name]}
        >
            <Textarea
                id={name}
                rows={3}
                value={form.data[name]}
                onChange={(event) => form.setData(name, event.target.value)}
            />
        </FormField>
    );
}
