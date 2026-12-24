import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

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
    className,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    allLabel: string;
    options: FilterOption[];
    className: string;
}) {
    return (
        <Select
            value={value || ALL}
            onValueChange={(next) => onChange(next === ALL ? '' : next)}
        >
            <SelectTrigger className={`h-8 w-auto ${className} gap-2 px-2.5`}>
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
