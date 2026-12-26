import type { ComponentProps } from 'react';
import { FormField } from '@/components/members/form/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

/** The parts of an Inertia form that a text field needs. */
export type TextForm<Name extends string> = {
    data: Record<Name, string>;
    errors: Partial<Record<Name, string>>;
    setData: (name: Name, value: string) => void;
};

export type TextFieldProps<Name extends string> = {
    form: TextForm<Name>;
    /** Also the id of the input. */
    name: Name;
    label: string;
    /** Takes two columns of a FormGrid. */
    wide?: boolean;
};

/** One-line text or number of a page form, with its label and error message. */
export function TextField<Name extends string>({
    form,
    name,
    label,
    wide,
    help,
    ...input
}: TextFieldProps<Name> & { help?: string } & Omit<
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

/** The same for text of several lines. */
export function LongTextField<Name extends string>({
    form,
    name,
    label,
    wide,
    required,
    placeholder,
}: TextFieldProps<Name> & { required?: boolean; placeholder?: string }) {
    return (
        <FormField
            label={label}
            htmlFor={name}
            required={required}
            wide={wide}
            error={form.errors[name]}
        >
            <Textarea
                id={name}
                rows={3}
                required={required}
                placeholder={placeholder}
                value={form.data[name]}
                onChange={(event) => form.setData(name, event.target.value)}
            />
        </FormField>
    );
}
