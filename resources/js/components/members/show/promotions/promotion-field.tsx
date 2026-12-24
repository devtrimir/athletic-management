import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';

/** Label, input and error message of one field in the promotion dialog. */
export function PromotionField({
    label,
    required = false,
    action,
    error,
    children,
}: {
    label: string;
    required?: boolean;
    action?: React.ReactNode;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="grid gap-1.5">
            <div className="flex h-5 items-center justify-between">
                <Label className="text-xs font-semibold">
                    {label}
                    {required && (
                        <>
                            {' '}
                            <span className="text-destructive">*</span>
                        </>
                    )}
                </Label>
                {action}
            </div>
            {children}
            <InputError message={error} />
        </div>
    );
}
