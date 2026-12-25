import type { FilterOption } from '@/components/shared/filter-select';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

/** Select has no empty value, so "all" stands in for it. */
const ALL = '__all__';

/** Filter that is coloured while in use and shows how many people each option has. */
export function CountedFilterSelect({
    label,
    value,
    options,
    counts,
    onChange,
}: {
    label: string;
    value: string;
    options: FilterOption[];
    counts: Record<string, number>;
    onChange: (value: string) => void;
}) {
    const { t } = useTranslation();
    const selected = options.find((option) => option.value === value);

    return (
        <Select
            value={value || ALL}
            onValueChange={(next) => onChange(next === ALL ? '' : next)}
        >
            <SelectTrigger
                className={cn(
                    'h-10 min-w-40 gap-2 rounded-md border px-3 text-sm',
                    value
                        ? 'border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-800 dark:bg-sky-950/30 dark:text-sky-100'
                        : 'bg-background text-muted-foreground',
                )}
            >
                <SelectValue>{selected?.label ?? label}</SelectValue>
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL}>
                    {t('All')} {label}
                </SelectItem>
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        <div className="flex min-w-40 items-center justify-between gap-3">
                            <span>{option.label}</span>
                            {counts[option.value] > 0 && (
                                <span className="text-xs text-muted-foreground">
                                    {counts[option.value]}
                                </span>
                            )}
                        </div>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
