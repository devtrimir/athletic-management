import { PanelLeftCloseIcon, PanelLeftOpenIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSidebar } from '@/components/ui/sidebar';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

/** Moves the sidebar one step on; on phones it opens and closes the menu. */
export function SidebarButton({
    action,
    className,
}: {
    action: string;
    className?: string;
}) {
    const { t } = useTranslation();
    const { isMobile, openMobile, toggleSidebar } = useSidebar();
    const mobileAction = openMobile ? 'Hide menu' : 'Show menu';
    const currentAction = isMobile ? mobileAction : action;
    const isClosing = ['Shrink menu', 'Hide menu'].includes(currentAction);

    return (
        <Button
            variant="ghost"
            size="icon"
            className={cn('h-7 w-7', className)}
            title={t(currentAction)}
            aria-label={t(currentAction)}
            onClick={toggleSidebar}
        >
            {isClosing ? <PanelLeftCloseIcon /> : <PanelLeftOpenIcon />}
        </Button>
    );
}
