import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Framed part of a page form, with an icon and a heading. */
export function FormCard({
    icon: Icon,
    title,
    description,
    aside,
    className,
    children,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    /** Shown to the right of the heading, such as a button. */
    aside?: ReactNode;
    /** For the part with the fields, such as the space between them. */
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className="overflow-hidden rounded-xl border bg-card">
            <div className="flex items-center gap-3 border-b px-6 py-4">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" />
                </div>
                <div className="flex-1">
                    <h2 className="text-sm font-semibold">{title}</h2>
                    <p className="text-xs text-muted-foreground">
                        {description}
                    </p>
                </div>
                {aside}
            </div>
            <div className={cn('p-6', className)}>{children}</div>
        </div>
    );
}
