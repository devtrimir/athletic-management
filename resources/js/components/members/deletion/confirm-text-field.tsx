import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/** Asks the user to type the member's PNO or name before a deletion. */
export function ConfirmTextField({
    id,
    prompt,
    fieldName,
    expected,
    value,
    onChange,
    className,
}: {
    id: string;
    /** Text with :field and :expected placeholders. */
    prompt: string;
    fieldName: string;
    expected: string;
    value: string;
    onChange: (value: string) => void;
    className: string;
}) {
    return (
        <div className={`${className} pt-1`}>
            <Label htmlFor={id} className="text-xs font-medium text-foreground">
                {prompt
                    .replace(':field', fieldName)
                    .replace(':expected', expected)}
            </Label>
            <Input
                id={id}
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={expected}
                autoComplete="off"
                className="font-mono text-sm"
            />
        </div>
    );
}
