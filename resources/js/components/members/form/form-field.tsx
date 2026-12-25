import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';

/** Label, input and error message of one field. */
export function FormField({
    label,
    htmlFor,
    required = false,
    hint,
    error,
    errorId,
    children,
}: {
    label: string;
    htmlFor?: string;
    required?: boolean;
    /** Short note shown after the label. */
    hint?: string;
    error?: string;
    /** For an input that names its error message in aria-describedby. */
    errorId?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={htmlFor}>
                {label}
                {required && (
                    <>
                        {' '}
                        <span className="text-destructive">*</span>
                    </>
                )}
                {hint && (
                    <>
                        {' '}
                        <span className="text-muted-foreground">{hint}</span>
                    </>
                )}
            </Label>
            {children}
            <InputError id={errorId} message={error} />
        </div>
    );
}
