import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconTile } from '@/components/shared/color-icon';
import { cn } from '@/lib/utils';

/** Framed part of a page form, with an icon and a heading. */
export function FormCard({
    icon,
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
                <IconTile icon={icon} />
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
