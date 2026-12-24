import { usePage } from '@inertiajs/react';

/** Settings pages bring their own side menu, so the app sidebar shrinks to an icon rail there. */
export function useIsSettingsPage(): boolean {
    return usePage().component.startsWith('settings/');
}
