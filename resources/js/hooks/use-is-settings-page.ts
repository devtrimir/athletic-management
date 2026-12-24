import { usePage } from '@inertiajs/react';

/** Session storage key for the last page seen outside Settings, used by its Back button. */
export const SETTINGS_BACK_URL_KEY = 'settings_back_url';

/** Settings pages bring their own side menu, so the app sidebar shrinks to an icon rail there. */
export function useIsSettingsPage(): boolean {
    return usePage().component.startsWith('settings/');
}
