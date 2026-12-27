import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type Total = { label: string; value: number };

/** Card above a list of achievements: what the list is, its totals and the add button. */
export function AchievementsHeader({
    icon: Icon,
    title,
    badge,
    description,
    totals,
    action,
}: {
    icon: LucideIcon;
    title: string;
    badge?: ReactNode;
    description: string;
    totals: Total[];
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-2">
                <div className="rounded-md bg-primary/10 p-2 text-primary">
                    <Icon className="size-4" />
                </div>
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold">{title}</h3>
                        {badge}
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {description}
                    </p>
                </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-5 sm:justify-end">
                {totals.map(({ label, value }) => (
                    <div key={label} className="text-right">
                        <div className="text-xs font-medium text-muted-foreground">
                            {label}
                        </div>
                        <div className="text-2xl font-semibold tabular-nums">
                            {value}
                        </div>
                    </div>
                ))}
                {action}
            </div>
        </div>
    );
}
