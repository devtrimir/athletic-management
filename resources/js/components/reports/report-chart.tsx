import { StackedBarChart } from '@/components/shared/charts';
import type { ChartRow, ChartSeries } from '@/components/shared/charts';
import { useTranslation } from '@/hooks/use-translation';

/** The texts are English here and translated when shown. */
export type ReportChartDefinition = {
    title: string;
    series: ChartSeries[];
    /** Shows the share of each series instead of its number. */
    asShare?: boolean;
    /** Starts with the longest bar instead of the first row of the table. */
    longestFirst?: boolean;
};

/** Graph of the rows of a report, without the rows that have nothing to show. */
export function ReportChart({
    rows,
    definition: { title, series, asShare, longestFirst },
}: {
    rows: ChartRow[];
    definition: ReportChartDefinition;
}) {
    const { t } = useTranslation();

    const barLength = (row: ChartRow) =>
        series.reduce((sum, { key }) => sum + Number(row[key]), 0);
    const filledRows = rows.filter((row) => barLength(row) > 0);
    const translatedSeries = series.map((item) => ({
        ...item,
        label: t(item.label),
    }));

    if (longestFirst) {
        filledRows.sort((a, b) => barLength(b) - barLength(a));
    }

    return (
        <section className="rounded-xl border bg-card">
            {/* Stays in view, so the colours can be read beside every bar. */}
            <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-t-xl border-b bg-card px-4 py-2.5 text-xs">
                <h3 className="text-sm font-semibold">{t(title)}</h3>
                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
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
            <div className="p-4">
                {filledRows.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {t('No data.')}
                    </p>
                ) : (
                    <StackedBarChart
                        rows={filledRows}
                        series={translatedSeries}
                        asShare={asShare}
                    />
                )}
            </div>
        </section>
    );
}
