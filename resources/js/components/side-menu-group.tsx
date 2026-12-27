import { Link } from '@inertiajs/react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import type { NavItem } from '@/types';

function SideMenuLink({
    item,
    isActive,
}: {
    item: NavItem;
    isActive: boolean;
}) {
    return (
        <Link
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
                'flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium transition-colors',
                isActive
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
            )}
        >
            {item.icon && <item.icon className="h-4 w-4 shrink-0" />}
            {item.title}
        </Link>
    );
}

/**
 * One titled group of links in the side menu of a section, with a line above
 * every group but the first. A link is also active on the pages below it,
 * unless the item sets `isActive` itself.
 */
export function SideMenuGroup({
    title,
    items,
}: {
    title: string;
    items: NavItem[];
}) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <div className="flex flex-col gap-0.5 not-first:mt-3 not-first:border-t not-first:border-foreground/15 not-first:pt-3">
            <p className="px-2 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {title}
            </p>
            {items.map((item) => (
                <SideMenuLink
                    key={toUrl(item.href)}
                    item={item}
                    isActive={item.isActive ?? isCurrentOrParentUrl(item.href)}
                />
            ))}
        </div>
    );
}
