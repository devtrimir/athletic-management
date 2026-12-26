import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import type { FilterOption } from '@/lib/filter-option';

// A select item cannot have an empty value, so "None" needs one of its own.
const NONE = 'none';

/** Select for a short fixed list; an optional field also gets an empty choice. */
export function OptionSelect({
    id,
    value,
    options,
    optional = false,
    emptyLabel = 'None',
    placeholder,
    required,
    className,
    onChange,
}: {
    id?: string;
    value: string;
    options: FilterOption[];
    optional?: boolean;
    emptyLabel?: string;
    /** Shown while the value is empty. */
    placeholder?: string;
    required?: boolean;
    className?: string;
    onChange: (value: string) => void;
}) {
    const { t } = useTranslation();
    const allOptions = optional
        ? [{ value: NONE, label: emptyLabel }, ...options]
        : options;

    return (
        <Select
            value={optional ? value || NONE : value}
            onValueChange={(next) => onChange(next === NONE ? '' : next)}
            required={required}
        >
            <SelectTrigger id={id} className={className}>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                {allOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {t(option.label)}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
