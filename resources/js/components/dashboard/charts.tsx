import {
    Bar,
    BarChart,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { cn } from '@/lib/utils';
import { formatCount } from './helpers';

export type ChartItem = { name: string; value: number; color: string };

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
