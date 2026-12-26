import { format } from 'date-fns';
import { X } from 'lucide-react';
import { useState } from 'react';
import { DatePickerPopover } from '@/components/date-picker-popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import {
    displayStoredDate,
    maskTypedDate,
    parseStoredDate,
    parseTypedDate,
} from '@/lib/date-input';
import { cn } from '@/lib/utils';

type Props = {
    value: string; // yyyy-MM-dd or empty string
    onChange: (value: string) => void;
    placeholder?: string;
    id?: string;
    className?: string;
    disabled?: boolean;
    minDate?: string;
    maxDate?: string;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
};

/** Date field: type dd/mm/yyyy or choose a day in the calendar. */
export function DatePicker({
    value,
    onChange,
    placeholder,
    id,
    className,
    disabled,
    minDate,
    maxDate,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
}: Props) {
    const { t } = useTranslation();
    // Text being typed, until the field loses focus; null shows the value.
    const [draft, setDraft] = useState<string | null>(null);

    const min = minDate ? parseStoredDate(minDate) : undefined;
    const max = maxDate ? parseStoredDate(maxDate) : undefined;
    const disabledDays = [
        ...(min ? [{ before: min }] : []),
        ...(max ? [{ after: max }] : []),
    ];

    function handleSelect(day: Date | undefined) {
        onChange(day ? format(day, 'yyyy-MM-dd') : '');
        setDraft(null);
    }

    function commitParsed(parsed: Date) {
        if (min && parsed < min) {
            onChange(minDate ?? '');

            return;
        }

        if (max && parsed > max) {
            onChange(maxDate ?? '');

            return;
        }

        onChange(format(parsed, 'yyyy-MM-dd'));
    }

    /** Only a complete date or an empty field changes the value. */
    function commitText(text: string) {
        if (!text.trim()) {
            onChange('');

            return;
        }

        const parsed = parseTypedDate(text);

        if (parsed) {
            commitParsed(parsed);
        }
    }

    function handleType(text: string) {
        const masked = maskTypedDate(text);

        setDraft(masked);
        commitText(masked);
    }

    function handleBlur() {
        // Without the draft, an invalid text goes back to the last valid
        // value; the server checks the date again on submit.
        setDraft(null);

        if (draft !== null) {
            commitText(draft);
        }
    }

    function clearDate() {
        setDraft(null);
        onChange('');
    }

    return (
        <div className={cn('flex w-full items-center gap-1.5', className)}>
            <Input
                id={id}
                type="text"
                inputMode="numeric"
                value={draft ?? displayStoredDate(value)}
                disabled={disabled}
                aria-invalid={ariaInvalid}
                aria-describedby={ariaDescribedBy}
                placeholder={placeholder ?? 'dd/mm/yyyy'}
                onChange={(event) => handleType(event.target.value)}
                onBlur={handleBlur}
                className="h-9 min-w-0 flex-1"
            />
            {value && !disabled && (
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-9 shrink-0"
                    onClick={clearDate}
                    aria-label={t('Clear date')}
                >
                    <X className="size-4" />
                </Button>
            )}
            <DatePickerPopover
                selected={parseStoredDate(value)}
                onSelect={handleSelect}
                label={placeholder ?? t('Pick a date')}
                disabled={disabled}
                disabledDays={disabledDays}
            />
        </div>
    );
}
