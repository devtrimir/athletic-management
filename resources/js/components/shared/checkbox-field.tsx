import InputError from '@/components/input-error';
import { Checkbox } from '@/components/ui/checkbox';

/** Framed yes or no choice of a page form, over the full width of a FormGrid. */
export function CheckboxField({
    label,
    help,
    checked,
    error,
    onChange,
}: {
    label: string;
    help?: string;
    checked: boolean;
    error?: string;
    onChange: (checked: boolean) => void;
}) {
    return (
        <div className="col-span-full grid gap-2">
            <label className="flex items-start gap-3 rounded-lg border bg-muted/30 px-4 py-3">
                <Checkbox
                    checked={checked}
                    onCheckedChange={(next) => onChange(next === true)}
                    className="mt-0.5"
                />
                <span className="grid gap-0.5">
                    <span className="text-sm font-medium">{label}</span>
                    {help && (
                        <span className="text-xs text-muted-foreground">
                            {help}
                        </span>
                    )}
                </span>
            </label>
            <InputError message={error} />
        </div>
    );
}
