import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import { useIsSettingsPage } from '@/hooks/use-is-settings-page';
import { cn } from '@/lib/utils';
import type { AppLayoutProps } from '@/types';

/** The sidebar and the rail hold their own button, so this one only appears while both are out of view. */
function ShowSidebarButton() {
    const { isMobile, state } = useSidebar();
    const isRail = useIsSettingsPage();

    if (!isMobile && (isRail || state === 'expanded')) {
        return null;
    }

    return <SidebarTrigger className="-mt-3 mb-2 -ml-1 print:hidden" />;
}

export default function AppSidebarLayout({ children }: AppLayoutProps) {
    const isSettingsPage = useIsSettingsPage();

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent
                variant="sidebar"
                className={cn(
                    'min-w-0 px-3 py-6 md:px-4',
                    // The default overflow-x-hidden stops the Settings menu from sticking.
                    isSettingsPage && 'overflow-x-clip',
                )}
            >
                <ShowSidebarButton />
                {children}
            </AppContent>
        </AppShell>
    );
}
