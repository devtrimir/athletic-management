import type { ComponentProps } from 'react';
import { FormField } from '@/components/members/form/form-field';
import { OptionSelect } from '@/components/shared/achievements/option-select';
import type { TextFieldProps } from '@/components/shared/text-fields';

type SelectFieldProps<Name extends string> = TextFieldProps<Name> &
    Pick<
        ComponentProps<typeof OptionSelect>,
        'options' | 'placeholder' | 'required'
    > & {
        /** Instead of storing the value, for a choice that changes other fields too. */
        onChange?: (value: string) => void;
    };

/** Choice from a list on a page form, with its label and error message. */
export function SelectField<Name extends string>({
    form,
    name,
    label,
    wide,
    onChange = (value) => form.setData(name, value),
    ...select
}: SelectFieldProps<Name>) {
    return (
        <FormField
            label={label}
            htmlFor={name}
            required={select.required}
            wide={wide}
            error={form.errors[name]}
        >
            <OptionSelect
                {...select}
                id={name}
                className="w-full"
                value={form.data[name]}
                onChange={onChange}
            />
        </FormField>
    );
}

const YES_NO_OPTIONS = [
    { value: '1', label: 'Yes' },
    { value: '0', label: 'No' },
];

/** Yes or no, kept in the form as "1" or "0". */
export function YesNoField<Name extends string>(props: TextFieldProps<Name>) {
    return <SelectField {...props} options={YES_NO_OPTIONS} />;
}
