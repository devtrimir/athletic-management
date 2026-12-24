import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export type FilterOption = { value: string; label: string };

/** Select has no empty value, so "all" stands in for it. */
const ALL = '_all';

/** Small dropdown for a filter row. An empty value means "all". */
export function FilterSelect({
    value,
    onChange,
    placeholder,
    allLabel,
    options,
    className = '',
    compact = true,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    allLabel: string;
    options: FilterOption[];
    className?: string;
    /** Small and only as wide as its text, or a full-size form field. */
    compact?: boolean;
}) {
    return (
        <Select
            value={value || ALL}
            onValueChange={(next) => onChange(next === ALL ? '' : next)}
        >
            <SelectTrigger
                className={cn(compact && 'h-8 w-auto gap-2 px-2.5', className)}
            >
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL}>{allLabel}</SelectItem>
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
