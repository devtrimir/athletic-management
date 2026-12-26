import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Card with a heading. */
export function Panel({
    title,
    description,
    aside,
    wideAside = false,
    className,
    children,
}: {
    title: string;
    description: string;
    /** Shown to the right of the heading. */
    aside?: ReactNode;
    /** On phones the aside goes below the heading. */
    wideAside?: boolean;
    className?: string;
    children: ReactNode;
}) {
    return (
        <section
            className={cn('rounded-lg border bg-card shadow-sm', className)}
        >
            <div
                className={cn(
                    'flex gap-3 border-b px-4 py-4 sm:px-5',
                    wideAside
                        ? 'flex-col sm:flex-row sm:items-center sm:justify-between'
                        : 'items-center justify-between',
                )}
            >
                <div>
                    <h2 className="text-sm font-semibold">{title}</h2>
                    <p className="text-xs text-muted-foreground">
                        {description}
                    </p>
                </div>
                {aside}
            </div>
            {children}
        </section>
    );
}

/** Takes the place of the records when there are none. */
export function EmptyNote({
    icon: Icon,
    title,
    description,
}: {
    icon: LucideIcon;
    title: string;
    description?: string;
}) {
    return (
        <div className="px-4 py-10 text-center sm:px-5">
            <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Icon className="size-5" />
            </div>
            <h3 className="mt-3 text-sm font-medium">{title}</h3>
            {description && (
                <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                    {description}
                </p>
            )}
        </div>
    );
}
