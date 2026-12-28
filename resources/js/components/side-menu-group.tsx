import { Link } from '@inertiajs/react';
import { ColorIcon } from '@/components/shared/color-icon';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useSectionMenuRail } from '@/hooks/use-section-menu-rail';
import { cn, toUrl } from '@/lib/utils';
import type { NavItem } from '@/types';

function SideMenuLink({
    item,
    isActive,
}: {
    item: NavItem;
    isActive: boolean;
}) {
    const { isRail } = useSectionMenuRail();

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Link
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                        'flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium transition-colors',
                        isRail && 'lg:justify-center',
                        isActive
                            ? 'bg-muted text-foreground'
                            : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                    )}
                >
                    {item.icon && (
                        <ColorIcon icon={item.icon} className="size-4" />
                    )}
                    <span className={cn(isRail && 'lg:sr-only')}>
                        {item.title}
                    </span>
                </Link>
            </TooltipTrigger>
            <TooltipContent
                side="right"
                className="max-lg:hidden"
                hidden={!isRail}
            >
                {item.title}
            </TooltipContent>
        </Tooltip>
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
    const { isRail } = useSectionMenuRail();

    return (
        <div className="flex flex-col gap-0.5 not-first:mt-3 not-first:border-t not-first:border-foreground/15 not-first:pt-3">
            <p
                className={cn(
                    'px-2 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase',
                    isRail && 'lg:sr-only',
                )}
            >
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
