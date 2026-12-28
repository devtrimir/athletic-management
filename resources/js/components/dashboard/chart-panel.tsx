import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ChartItem } from '@/components/shared/charts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/** Card around a chart. Shows `emptyText` instead when every number is zero. */
export function ChartPanel({
    title,
    description,
    icon: Icon,
    iconClassName,
    items,
    emptyText,
    children,
}: {
    title: string;
    description: string;
    icon: LucideIcon;
    iconClassName: string;
    items: ChartItem[];
    emptyText: string;
    children: ReactNode;
}) {
    const hasData = items.some((item) => item.value > 0);

    return (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                    <Icon
                        className={cn('h-4 w-4 fill-current/20', iconClassName)}
                    />
                    {title}
                </CardTitle>
                <p className="text-xs text-muted-foreground">{description}</p>
            </CardHeader>
            <CardContent className="pb-4">
                {hasData ? (
                    children
                ) : (
                    <div className="flex h-[220px] items-center justify-center rounded-md border border-dashed text-center text-sm text-muted-foreground">
                        {emptyText}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
