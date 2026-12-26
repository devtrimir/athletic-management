import type { ReactNode } from 'react';
import { DatePicker } from '@/components/date-picker';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { InchargeField, InchargeForm } from './use-incharge-form';

type FieldProps = {
    form: InchargeForm;
    field: InchargeField;
    label: string;
    className?: string;
};

export function fieldId(form: InchargeForm, field: InchargeField): string {
    return `${form.action}-${field}`;
}

/** Label above and error message below one input. */
export function FieldRow({
    form,
    field,
    label,
    className,
    children,
}: FieldProps & { children: ReactNode }) {
    return (
        <div className={cn('grid gap-2', className)}>
            <Label htmlFor={fieldId(form, field)}>{label}</Label>
            {children}
            <InputError message={form.errorFor(field)} />
        </div>
    );
}

export function TextField(props: FieldProps) {
    const { form, field } = props;

    return (
        <FieldRow {...props}>
            <Input
                id={fieldId(form, field)}
                value={form.data[field]}
                onChange={(event) => form.setField(field, event.target.value)}
            />
        </FieldRow>
    );
}

export function DateField(props: FieldProps) {
    const { form, field } = props;
    const { t } = useTranslation();

    return (
        <FieldRow {...props}>
            <DatePicker
                id={fieldId(form, field)}
                value={form.data[field] ?? ''}
                onChange={(value) => form.setField(field, value)}
                placeholder={t('Select date')}
            />
        </FieldRow>
    );
}
