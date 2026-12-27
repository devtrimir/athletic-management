import { ChevronDown } from 'lucide-react';
import { StackedBarChart } from '@/components/shared/charts';
import type { ChartRow, ChartSeries } from '@/components/shared/charts';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { useTranslation } from '@/hooks/use-translation';

/** More bars would push the table off the page. */
const MAX_BARS = 10;

/** The texts are English here and translated when shown. */
export type ReportChartDefinition = {
    title: string;
    series: ChartSeries[];
    /** Shows the share of each series instead of its number. */
    asShare?: boolean;
    /** Which rows are shown when there are too many: the longest bars, or the first ones of the table. */
    choose: 'largest' | 'first';
    /** Names the rows that are shown when there are too many. */
    chosenLabel: string;
};

/** Chart above the table of a report, which can be closed to give the table more room. */
export function ReportChart({
    rows,
    definition: { title, series, asShare, choose, chosenLabel },
}: {
    rows: ChartRow[];
    definition: ReportChartDefinition;
}) {
    const { t } = useTranslation();

    const barLength = (row: ChartRow) =>
        series.reduce((sum, { key }) => sum + Number(row[key]), 0);
    const filledRows = rows.filter((row) => barLength(row) > 0);
    const isCut = filledRows.length > MAX_BARS;
    const sortedRows =
        isCut && choose === 'largest'
            ? [...filledRows].sort((a, b) => barLength(b) - barLength(a))
            : filledRows;
    const translatedSeries = series.map((item) => ({
        ...item,
        label: t(item.label),
    }));

    if (filledRows.length === 0) {
        return null;
    }

    return (
        <Collapsible
            defaultOpen
            className="shrink-0 rounded-xl border bg-card px-3 py-2"
        >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <CollapsibleTrigger className="group flex cursor-pointer items-center gap-1.5 text-sm font-semibold">
                    <ChevronDown className="size-4 text-muted-foreground transition-transform group-data-[state=closed]:-rotate-90" />
                    {t(title)}
                </CollapsibleTrigger>
                {isCut && (
                    <span className="text-muted-foreground">
                        {t(chosenLabel)}: {MAX_BARS} / {filledRows.length}
                    </span>
                )}
                <ul className="ml-auto flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
                    {translatedSeries.map(({ key, label, color }) => (
                        <li key={key} className="flex items-center gap-1.5">
                            <span
                                className="size-2.5 rounded-full"
                                style={{ backgroundColor: color }}
                            />
                            {label}
                        </li>
                    ))}
                </ul>
            </div>
            <CollapsibleContent className="pt-2">
                <StackedBarChart
                    rows={sortedRows.slice(0, MAX_BARS)}
                    series={translatedSeries}
                    asShare={asShare}
                />
            </CollapsibleContent>
        </Collapsible>
    );
}
