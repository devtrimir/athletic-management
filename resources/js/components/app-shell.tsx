import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import {
    SETTINGS_BACK_URL_KEY,
    useIsSettingsPage,
} from '@/hooks/use-is-settings-page';
import type { AppVariant } from '@/types';

type Props = {
    children: ReactNode;
    variant?: AppVariant;
};

export function AppShell({ children, variant = 'sidebar' }: Props) {
    const { props, url } = usePage();
    const isOpen = props.sidebarOpen;
    const isRail = useIsSettingsPage();
    const [isRailExpanded, setIsRailExpanded] = useState(false);

    // Every visit to Settings starts with the rail, even if it was expanded last time.
    if (!isRail && isRailExpanded) {
        setIsRailExpanded(false);
    }

    useEffect(() => {
        if (!isRail) {
            sessionStorage.setItem(SETTINGS_BACK_URL_KEY, url);
        }
    }, [isRail, url]);

    if (variant === 'header') {
        return (
            <div className="flex min-h-screen w-full flex-col">{children}</div>
        );
    }

    return (
        <SidebarProvider
            defaultOpen={isOpen}
            open={isRail ? isRailExpanded : undefined}
            onOpenChange={isRail ? setIsRailExpanded : undefined}
        >
            {children}
        </SidebarProvider>
    );
}
