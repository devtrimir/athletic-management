import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import {
    SECTION_BACK_URL_KEY,
    SETTINGS_BACK_URL_KEY,
    usePageSection,
} from '@/hooks/use-page-section';
import type { AppVariant } from '@/types';

type Props = {
    children: ReactNode;
    variant?: AppVariant;
    isSidebarExpanded?: boolean;
    onSidebarToggle?: () => void;
};

export function AppShell({
    children,
    variant = 'sidebar',
    isSidebarExpanded,
    onSidebarToggle,
}: Props) {
    const { url } = usePage();
    const section = usePageSection();

    useEffect(() => {
        if (section !== 'settings') {
            sessionStorage.setItem(SETTINGS_BACK_URL_KEY, url);
        }

        if (section === null) {
            sessionStorage.setItem(SECTION_BACK_URL_KEY, url);
        }
    }, [section, url]);

    if (variant === 'header') {
        return (
            <div className="flex min-h-screen w-full flex-col">{children}</div>
        );
    }

    return (
        <SidebarProvider
            open={isSidebarExpanded}
            onOpenChange={onSidebarToggle}
        >
            {children}
        </SidebarProvider>
    );
}
