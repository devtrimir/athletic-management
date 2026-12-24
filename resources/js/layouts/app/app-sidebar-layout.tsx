import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { SidebarTrigger, useSidebar } from '@/components/ui/sidebar';
import type { AppLayoutProps } from '@/types';

/** The sidebar holds its own hide button, so this one only appears while the sidebar is out of view. */
function ShowSidebarButton() {
    const { isMobile, state } = useSidebar();

    if (!isMobile && state === 'expanded') {
        return null;
    }

    return <SidebarTrigger className="-mt-3 mb-2 -ml-1 print:hidden" />;
}

export default function AppSidebarLayout({ children }: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="min-w-0 px-4 py-6 md:px-6">
                <ShowSidebarButton />
                {children}
            </AppContent>
        </AppShell>
    );
}
