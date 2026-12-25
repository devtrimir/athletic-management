import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';

type Option = { value: string; label: string };

// A select item cannot have an empty value, so "None" needs one of its own.
const NONE = 'none';

/** Select for a short fixed list; an optional field also gets a "None" choice. */
export function OptionSelect({
    value,
    options,
    optional = false,
    onChange,
}: {
    value: string;
    options: Option[];
    optional?: boolean;
    onChange: (value: string) => void;
}) {
    const { t } = useTranslation();
    const allOptions = optional
        ? [{ value: NONE, label: 'None' }, ...options]
        : options;

    return (
        <Select
            value={optional ? value || NONE : value}
            onValueChange={(next) => onChange(next === NONE ? '' : next)}
        >
            <SelectTrigger>
                <SelectValue />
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
