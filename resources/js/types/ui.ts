import type { ReactNode } from 'react';
import type { BreadcrumbItem } from '@/types/navigation';

export type AppLayoutProps = {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
};

export type AppVariant = 'header' | 'sidebar';

export type FlashToast = {
    type: 'success' | 'info' | 'warning' | 'error';
    message: string;
};

export type AuthBackgroundPreset = 'logo' | 'stadium';

export type AuthLayoutProps = {
    children?: ReactNode;
    name?: string;
    title?: string;
    description?: string;
    defaultBackground?: AuthBackgroundPreset;
};

/** Saved sidebar size. The two rail values differ in where the next click leads. */
export type SidebarState = 'expanded' | 'rail' | 'hidden' | 'rail-opening';
