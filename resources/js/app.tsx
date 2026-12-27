import { createInertiaApp } from '@inertiajs/react';
import { configureEcho } from '@laravel/echo-react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import ExternalCoachLayout from '@/layouts/external-coach-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { registerRequestErrorToasts } from '@/lib/request-error-toasts';

configureEcho({
    broadcaster: 'reverb',
});

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

registerRequestErrorToasts();

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
                return null;
            case name === 'reports/print':
                return null;
            case name === 'reports/medals/print':
                return null;
            case name === 'members/print':
                return null;
            case name === 'external-coaches/print':
                return null;
            case name === 'external-coach-performance-updates/print':
                return null;
            case name === 'external-training-attendances/print':
                return null;
            case name === 'external-coaching-assignments/print':
                return null;
            case name === 'training-venues/print':
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('external-coach/auth/'):
                return AuthLayout;
            case name.startsWith('external-coach/'):
                return ExternalCoachLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
