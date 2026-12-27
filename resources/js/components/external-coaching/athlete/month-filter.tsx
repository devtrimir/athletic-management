import { CalendarDays } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { MonthControls } from './month-controls';
import type { MonthOption } from './types';

/** Choice of the month; the children are the numbers for that month. */
export function MonthFilter({
    months,
    selected,
    onSelect,
    children,
}: {
    months: MonthOption[];
    selected: string;
    onSelect: (month: string) => void;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <section className="rounded-lg border bg-card p-3 shadow-sm">
            <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium tracking-normal text-muted-foreground uppercase">
                        <CalendarDays className="size-3.5" />
                        {t('Month filter')}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold">
                            {months.find(({ value }) => value === selected)
                                ?.label ?? ''}
                        </span>
                        {children}
                    </div>
                </div>
                <MonthControls
                    months={months}
                    selected={selected}
                    onSelect={onSelect}
                />
            </div>
        </section>
    );
}

export function MonthStat({
    label,
    value,
    warning = false,
}: {
    label: string;
    value: string | number;
    warning?: boolean;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs',
                warning
                    ? 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700/70 dark:bg-amber-900/20 dark:text-amber-100'
                    : 'border-border bg-background text-foreground',
            )}
        >
            <span className="text-muted-foreground">{label}</span>
            <span className="font-semibold">{value}</span>
        </span>
    );
}

/** The two numbers that both tabs show: records to look at, and the latest record. */
export function AttentionAndLastStats({
    attention,
    lastDate,
}: {
    attention: number;
    lastDate?: string;
}) {
    const { t } = useTranslation();

    return (
        <>
            <MonthStat
                label={t('Attention')}
                value={attention}
                warning={attention > 0}
            />
            <MonthStat label={t('Last')} value={formatDate(lastDate, '-')} />
        </>
    );
}
