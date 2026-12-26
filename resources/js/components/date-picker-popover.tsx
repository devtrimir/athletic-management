import { usePage } from '@inertiajs/react';
import { addMonths, format, setMonth, setYear } from 'date-fns';
import { enUS, hi } from 'date-fns/locale';
import { CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';

const FIRST_YEAR = 1950;
const LAST_YEAR = 2050;

const YEAR_OPTIONS = Array.from(
    { length: LAST_YEAR - FIRST_YEAR + 1 },
    (_, index) => String(FIRST_YEAR + index),
);

/** Language of the month and day names. */
function useDateLocale() {
    return usePage().props.locale === 'hi' ? hi : enUS;
}

/** The calendar button of a `DatePicker` and the calendar it opens. */
export function DatePickerPopover({
    selected,
    onSelect,
    label,
    disabled,
    disabledDays,
}: {
    selected: Date | undefined;
    onSelect: (day: Date | undefined) => void;
    label: string;
    disabled?: boolean;
    disabledDays: ComponentProps<typeof Calendar>['disabled'];
}) {
    const locale = useDateLocale();
    const [open, setOpen] = useState(false);
    const [month, setDisplayMonth] = useState(selected ?? new Date());

    function handleOpenChange(nextOpen: boolean) {
        setOpen(nextOpen);

        if (nextOpen && selected) {
            setDisplayMonth(selected);
        }
    }

    function handleSelect(day: Date | undefined) {
        onSelect(day);
        setOpen(false);
    }

    return (
        <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    disabled={disabled}
                    className="size-9 shrink-0 px-0"
                    aria-label={label}
                >
                    <CalendarIcon className="size-4 opacity-70" />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-[296px] max-w-[calc(100vw-1rem)] p-0"
                align="end"
            >
                <MonthNavigation month={month} onChange={setDisplayMonth} />
                <Calendar
                    mode="single"
                    locale={locale}
                    selected={selected}
                    onSelect={handleSelect}
                    month={month}
                    onMonthChange={setDisplayMonth}
                    startMonth={new Date(FIRST_YEAR, 0, 1)}
                    endMonth={new Date(LAST_YEAR, 11, 31)}
                    disabled={disabledDays}
                    hideNavigation
                    className="p-2"
                    classNames={{
                        month_caption: 'hidden',
                    }}
                />
            </PopoverContent>
        </Popover>
    );
}

/** Arrows and lists to choose the month that the calendar shows. */
function MonthNavigation({
    month,
    onChange,
}: {
    month: Date;
    onChange: (month: Date) => void;
}) {
    const { t } = useTranslation();
    const locale = useDateLocale();
    const monthNames = Array.from({ length: 12 }, (_, index) =>
        format(new Date(2026, index, 1), 'MMM', { locale }),
    );

    return (
        <div className="flex items-center gap-2 border-b p-2">
            <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8 shrink-0"
                onClick={() => onChange(addMonths(month, -1))}
                aria-label={t('Previous month')}
            >
                <ChevronLeft className="size-4" />
            </Button>
            <Select
                value={String(month.getMonth())}
                onValueChange={(value) =>
                    onChange(setMonth(month, Number(value)))
                }
            >
                <SelectTrigger className="h-8 min-w-0 flex-1">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {monthNames.map((name, index) => (
                        <SelectItem key={name} value={String(index)}>
                            {name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select
                value={String(month.getFullYear())}
                onValueChange={(value) =>
                    onChange(setYear(month, Number(value)))
                }
            >
                <SelectTrigger className="h-8 w-24 shrink-0">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {YEAR_OPTIONS.map((year) => (
                        <SelectItem key={year} value={year}>
                            {year}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8 shrink-0"
                onClick={() => onChange(addMonths(month, 1))}
                aria-label={t('Next month')}
            >
                <ChevronRight className="size-4" />
            </Button>
        </div>
    );
}
