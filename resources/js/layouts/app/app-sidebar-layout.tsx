import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { SidebarButton } from '@/components/sidebar-button';
import { useSidebar } from '@/components/ui/sidebar';
import { usePageSection } from '@/hooks/use-page-section';
import { useSidebarSteps } from '@/hooks/use-sidebar-steps';
import { cn } from '@/lib/utils';
import type { AppLayoutProps } from '@/types';

/** The sidebar and the rail hold their own button, so this one only appears while both are out of view. */
function ShowSidebarButton({
    isHidden,
    action,
}: {
    isHidden: boolean;
    action: string;
}) {
    const { isMobile } = useSidebar();

    if (!isMobile && !isHidden) {
        return null;
    }

    return (
        <SidebarButton
            action={action}
            className="-mt-3 mb-2 -ml-1 print:hidden"
        />
    );
}

export default function AppSidebarLayout({ children }: AppLayoutProps) {
    const hasSideMenu = usePageSection() !== null;
    const { view, action, goToNext } = useSidebarSteps();
    const isHidden = view === 'hidden';

    return (
        <AppShell
            variant="sidebar"
            isSidebarExpanded={view === 'expanded'}
            onSidebarToggle={goToNext}
        >
            <AppSidebar isHidden={isHidden} buttonAction={action} />
            <AppContent
                variant="sidebar"
                className={cn(
                    'min-w-0 px-3 py-6 md:px-4',
                    // The default overflow-x-hidden stops the side menu of a section and the form bar from sticking.
                    'has-data-[slot=form-action-bar]:overflow-x-clip',
                    hasSideMenu && 'overflow-x-clip',
                )}
            >
                <ShowSidebarButton isHidden={isHidden} action={action} />
                {children}
            </AppContent>
        </AppShell>
    );
}
