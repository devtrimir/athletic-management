import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconTile } from '@/components/shared/color-icon';
import { cn } from '@/lib/utils';

type HeadingProps = {
    icon: LucideIcon;
    title: string;
    description: ReactNode;
};

export function PanelHeading({
    icon,
    title,
    description,
    className,
}: HeadingProps & { className?: string }) {
    return (
        <div className={cn('flex items-center gap-3 border-b', className)}>
            <IconTile icon={icon} />
            <div className="min-w-0">
                <h2 className="text-sm font-semibold">{title}</h2>
                <p className="text-xs text-muted-foreground">{description}</p>
            </div>
        </div>
    );
}

/** Framed part of the page with a heading. */
export function Panel({
    wide = false,
    children,
    ...heading
}: HeadingProps & {
    /** Takes both columns of the page. */
    wide?: boolean;
    children: ReactNode;
}) {
    return (
        <section
            className={cn(
                'overflow-hidden rounded-lg border bg-card',
                wide && 'lg:col-span-2',
            )}
        >
            <PanelHeading {...heading} className="px-4 py-3" />
            {children}
        </section>
    );
}
