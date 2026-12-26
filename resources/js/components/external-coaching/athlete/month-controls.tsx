import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { MonthOption } from './types';

type MonthControlsProps = {
    /** Oldest first. */
    months: MonthOption[];
    selected: string;
    onSelect: (month: string) => void;
};

export function MonthControls(props: MonthControlsProps) {
    return (
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
            <MonthAndYear {...props} />
            <MonthSteps {...props} />
        </div>
    );
}

function MonthAndYear({ months, selected, onSelect }: MonthControlsProps) {
    const { t } = useTranslation();
    const year = yearOf(selected);
    const years = [...new Set(months.map(({ value }) => yearOf(value)))]
        .sort()
        .reverse();

    /** Keeps the month where possible, otherwise takes the latest one of that year. */
    function selectYear(nextYear: string): void {
        const sameMonth = `${nextYear}-${selected.slice(5)}`;
        const inNextYear = months
            .map(({ value }) => value)
            .filter((value) => yearOf(value) === nextYear);

        onSelect(
            inNextYear.includes(sameMonth)
                ? sameMonth
                : inNextYear[inNextYear.length - 1],
        );
    }

    return (
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_88px] overflow-hidden rounded-md border bg-background shadow-xs sm:grid-cols-[minmax(0,1fr)_96px]">
            <JoinedSelect
                value={selected}
                onChange={onSelect}
                placeholder={t('Month')}
                options={months
                    .filter(({ value }) => yearOf(value) === year)
                    .map(({ value, label, count }) => ({
                        value,
                        label: `${withoutYear(label)} (${count})`,
                    }))}
                className="border-r"
            />
            <JoinedSelect
                value={year}
                onChange={selectYear}
                placeholder={t('Year')}
                options={years.map((value) => ({ value, label: value }))}
            />
        </div>
    );
}

/** Select without its own frame, because month and year share one. */
function JoinedSelect({
    value,
    onChange,
    placeholder,
    options,
    className,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    options: { value: string; label: string }[];
    className?: string;
}) {
    return (
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger
                className={cn(
                    'h-9 rounded-none border-0 bg-transparent shadow-none focus:ring-0',
                    className,
                )}
            >
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

function MonthSteps({ months, selected, onSelect }: MonthControlsProps) {
    const { t } = useTranslation();
    const index = months.findIndex(({ value }) => value === selected);
    const lastIndex = months.length - 1;

    return (
        <div className="grid min-w-0 grid-cols-[36px_minmax(0,1fr)_36px] overflow-hidden rounded-md border bg-background shadow-xs sm:w-auto sm:grid-cols-[40px_minmax(82px,1fr)_40px]">
            <Button
                variant="ghost"
                size="sm"
                className="h-9 rounded-none border-r px-2"
                aria-label={t('Previous month')}
                disabled={index <= 0}
                onClick={() => onSelect(months[index - 1].value)}
            >
                <ChevronLeft className="size-4" />
            </Button>
            <Button
                variant="ghost"
                size="sm"
                className="h-9 rounded-none border-r px-3"
                disabled={index === lastIndex}
                onClick={() => onSelect(months[lastIndex].value)}
            >
                {t('Current')}
            </Button>
            <Button
                variant="ghost"
                size="sm"
                className="h-9 rounded-none px-2"
                aria-label={t('Next month')}
                disabled={index === -1 || index >= lastIndex}
                onClick={() => onSelect(months[index + 1].value)}
            >
                <ChevronRight className="size-4" />
            </Button>
        </div>
    );
}

function yearOf(month: string): string {
    return month.slice(0, 4);
}

/** "December 2026" -> "December". */
function withoutYear(label: string): string {
    return label.replace(/\s*\d{4}$/, '');
}
