import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

/** Card with a heading, the number of records and the records, or a note when there are none. */
export function ListPanel({
    title,
    description,
    count,
    emptyIcon: EmptyIcon,
    emptyTitle,
    emptyDescription,
    className,
    children,
}: {
    title: string;
    description: string;
    count: number;
    emptyIcon: LucideIcon;
    emptyTitle: string;
    emptyDescription?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <section
            className={cn('rounded-lg border bg-card shadow-sm', className)}
        >
            <div className="flex items-center justify-between gap-3 border-b px-4 py-4 sm:px-5">
                <div>
                    <h2 className="text-sm font-semibold">{title}</h2>
                    <p className="text-xs text-muted-foreground">
                        {description}
                    </p>
                </div>
                <Badge variant="secondary">{count}</Badge>
            </div>

            {count > 0 ? (
                children
            ) : (
                <div className="px-4 py-10 text-center sm:px-5">
                    <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <EmptyIcon className="size-5" />
                    </div>
                    <h3 className="mt-3 text-sm font-medium">{emptyTitle}</h3>
                    {emptyDescription && (
                        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                            {emptyDescription}
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}
