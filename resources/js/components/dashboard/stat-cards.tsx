import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { formatCount } from '@/lib/format-count';
import { cn } from '@/lib/utils';

const TONE_CLASSES = {
    active: 'text-emerald-600 dark:text-emerald-400',
    bronze: 'text-orange-700 dark:text-orange-300',
    gold: 'text-amber-600 dark:text-amber-300',
    inactive: 'text-muted-foreground',
    merit: 'text-blue-600 dark:text-blue-300',
    silver: 'text-slate-500 dark:text-slate-300',
    total: 'text-foreground',
};

export type Metric = {
    label: string;
    value: number;
    tone: keyof typeof TONE_CLASSES;
    href?: string;
};

type CardProps = {
    title: string;
    icon: LucideIcon;
    /** Hex color of the icon; its background is a lighter shade of it. */
    color: string;
};

/** Card with several numbers. Each number can open its own list. */
export function MetricsCard({
    title,
    sub,
    icon,
    color,
    metrics,
    isWide = false,
}: CardProps & {
    sub?: string;
    metrics: Metric[];
    /** Takes the place of two cards and shows up to five numbers in one row. */
    isWide?: boolean;
}) {
    return (
        <StatCardFrame className={cn(isWide && 'lg:col-span-2')}>
            <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{title}</p>
                    {sub && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {sub}
                        </p>
                    )}
                </div>
                <CardIcon icon={icon} color={color} className="h-10 w-10" />
            </div>
            <div
                className={cn(
                    'grid grid-cols-3 gap-2',
                    isWide && 'sm:grid-cols-5',
                )}
            >
                {metrics.map((metric) => (
                    <MetricValue key={metric.label} metric={metric} />
                ))}
            </div>
        </StatCardFrame>
    );
}

/** Card with one large number that opens a list. */
export function CountCard({
    title,
    icon,
    color,
    count,
    href,
}: CardProps & { count: number; href: string }) {
    return (
        <Link href={href}>
            <StatCardFrame>
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-muted-foreground">
                            {title}
                        </p>
                        <p className="mt-1 text-3xl font-bold tracking-tight">
                            {formatCount(count)}
                        </p>
                    </div>
                    <CardIcon icon={icon} color={color} className="h-11 w-11" />
                </div>
            </StatCardFrame>
        </Link>
    );
}

function StatCardFrame({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <Card
            className={cn(
                'relative h-full overflow-hidden py-4 transition-shadow hover:shadow-md',
                className,
            )}
        >
            <CardContent className="px-5">{children}</CardContent>
        </Card>
    );
}

function CardIcon({
    icon: Icon,
    color,
    className,
}: {
    icon: LucideIcon;
    color: string;
    className: string;
}) {
    return (
        <div
            className={cn(
                'flex shrink-0 items-center justify-center rounded-lg',
                className,
            )}
            style={{ backgroundColor: `${color}18` }}
        >
            <Icon className="h-5 w-5 fill-current/20" style={{ color }} />
        </div>
    );
}

/** One number in a small box, which can open its list. */
export function MetricValue({ metric }: { metric: Metric }) {
    const box = (
        <div className="min-w-0 rounded-md border bg-background px-3 py-2">
            <p className="truncate text-xs text-muted-foreground">
                {metric.label}
            </p>
            <p
                className={cn(
                    'mt-1 text-xl font-semibold tracking-tight',
                    TONE_CLASSES[metric.tone],
                )}
            >
                {formatCount(metric.value)}
            </p>
        </div>
    );

    if (!metric.href) {
        return box;
    }

    return (
        <Link
            href={metric.href}
            className="rounded-md ring-offset-2 ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
            {box}
        </Link>
    );
}
