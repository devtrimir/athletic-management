import {
    Bar,
    BarChart,
    BarStack,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { formatCount } from '@/lib/format-count';
import { cn } from '@/lib/utils';

export type ChartItem = { name: string; value: number; color: string };

/** One colour of a stacked bar. The rows of the chart hold its number under `key`. */
export type ChartSeries = { key: string; label: string; color: string };

/** One stacked bar: its name and the number of each series. */
export type ChartRow = { name: string } & Record<string, string | number>;

const RING_WIDTH = 28;

const TOOLTIP_STYLE = {
    borderRadius: '8px',
    fontSize: '12px',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--popover)',
    color: 'var(--popover-foreground)',
};

/** Without it, each line has the color of its bar or slice, which can be unreadable. */
const TOOLTIP_ITEM_STYLE = { color: 'inherit' };

/** Ring with a legend below it. */
export function DonutChart({
    items,
    outerRadius,
    legendClassName,
}: {
    items: ChartItem[];
    outerRadius: number;
    legendClassName: string;
}) {
    return (
        <>
            <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                    <Pie
                        data={items}
                        cx="50%"
                        cy="50%"
                        innerRadius={outerRadius - RING_WIDTH}
                        outerRadius={outerRadius}
                        paddingAngle={3}
                        dataKey="value"
                    >
                        {items.map((item) => (
                            <Cell key={item.name} fill={item.color} />
                        ))}
                    </Pie>
                    <Tooltip
                        formatter={(value) => formatCount(value as number)}
                        contentStyle={TOOLTIP_STYLE}
                        itemStyle={TOOLTIP_ITEM_STYLE}
                    />
                </PieChart>
            </ResponsiveContainer>
            <div className={cn('mt-2', legendClassName)}>
                {items.map((item) => (
                    <div
                        key={item.name}
                        className="flex items-center gap-1.5 text-xs"
                    >
                        <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate text-muted-foreground">
                            {item.name}
                        </span>
                        <span className="font-semibold">{item.value}</span>
                    </div>
                ))}
            </div>
        </>
    );
}

/** One bar per item. `valueLabel` names the number in the tooltip. */
export function CountBarChart({
    items,
    barSize,
    nameFontSize,
    valueLabel,
}: {
    items: ChartItem[];
    barSize: number;
    nameFontSize: number;
    valueLabel: string;
}) {
    return (
        <ResponsiveContainer width="100%" height={220}>
            <BarChart data={items} barSize={barSize} margin={{ left: -20 }}>
                <XAxis
                    dataKey="name"
                    tick={{ fontSize: nameFontSize }}
                    axisLine={false}
                    tickLine={false}
                />
                <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                />
                <Tooltip
                    cursor={{ fill: 'var(--accent)' }}
                    formatter={(value) => [
                        formatCount(value as number),
                        valueLabel,
                    ]}
                    contentStyle={TOOLTIP_STYLE}
                    itemStyle={TOOLTIP_ITEM_STYLE}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {items.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}

const STACKED_ROW_HEIGHT = 28;
const STACKED_AXIS_HEIGHT = 24;

/** A longer name would leave no room for the bars. The tooltip shows it in full. */
const MAX_NAME_LENGTH = 26;

function shortName(name: string): string {
    return name.length > MAX_NAME_LENGTH
        ? `${name.slice(0, MAX_NAME_LENGTH - 1)}…`
        : name;
}

function percentText(share: number): string {
    return `${Math.round(share * 100)}%`;
}

/** One horizontal bar per row, made of the numbers of every series. */
export function StackedBarChart({
    rows,
    series,
    asShare = false,
}: {
    rows: ChartRow[];
    series: ChartSeries[];
    /** Every bar is 100% long, so rows with few and with many can be compared. */
    asShare?: boolean;
}) {
    const tick = { fontSize: 11, fill: 'var(--muted-foreground)' };

    return (
        <ResponsiveContainer
            width="100%"
            height={rows.length * STACKED_ROW_HEIGHT + STACKED_AXIS_HEIGHT}
        >
            <BarChart
                data={rows}
                layout="vertical"
                stackOffset={asShare ? 'expand' : 'none'}
                barSize={18}
                margin={{ top: 0, right: 16, bottom: 0, left: 0 }}
            >
                <XAxis
                    type="number"
                    // Above the bars, so it is in view when a long chart is scrolled.
                    orientation="top"
                    allowDecimals={asShare}
                    domain={asShare ? [0, 1] : undefined}
                    height={STACKED_AXIS_HEIGHT}
                    tickFormatter={asShare ? percentText : formatCount}
                    tick={tick}
                    axisLine={false}
                    tickLine={false}
                />
                <YAxis
                    type="category"
                    dataKey="name"
                    width="auto"
                    interval={0}
                    tickFormatter={shortName}
                    tick={tick}
                    axisLine={false}
                    tickLine={false}
                />
                <Tooltip
                    cursor={{ fill: 'var(--accent)' }}
                    formatter={(value) => formatCount(value as number)}
                    contentStyle={TOOLTIP_STYLE}
                    itemStyle={TOOLTIP_ITEM_STYLE}
                />
                <BarStack radius={[0, 4, 4, 0]}>
                    {series.map(({ key, label, color }) => (
                        <Bar
                            key={key}
                            dataKey={key}
                            name={label}
                            fill={color}
                            // A line in the colour of the card keeps neighbouring parts apart.
                            stroke="var(--card)"
                        />
                    ))}
                </BarStack>
            </BarChart>
        </ResponsiveContainer>
    );
}
