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

/** Select for a short fixed list; an optional field also gets an empty choice. */
export function OptionSelect({
    id,
    value,
    options,
    optional = false,
    emptyLabel = 'None',
    onChange,
}: {
    id?: string;
    value: string;
    options: Option[];
    optional?: boolean;
    emptyLabel?: string;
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
        >
            <SelectTrigger id={id}>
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
