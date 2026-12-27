import { usePage } from '@inertiajs/react';

/** Session storage key for the last page seen outside Settings, used by its Back button. */
export const SETTINGS_BACK_URL_KEY = 'settings_back_url';

/**
 * Session storage key for the last page seen outside every section, used by the
 * Back button of the others. It skips Settings, or the two would lead to each other.
 */
export const SECTION_BACK_URL_KEY = 'section_back_url';

export type PageSection = 'settings' | 'reports' | 'external-coaching';

/** The page folders of each section that has a side menu of its own. */
const SECTION_FOLDERS: Record<string, PageSection> = {
    settings: 'settings',
    reports: 'reports',
    'external-coaches': 'external-coaching',
    'training-venues': 'external-coaching',
    'external-coaching-assignments': 'external-coaching',
    'external-training-attendances': 'external-coaching',
    'external-coach-performance-updates': 'external-coaching',
};

export function pageSection(component: string): PageSection | null {
    return SECTION_FOLDERS[component.split('/')[0]] ?? null;
}

/** Pages of a section bring their own side menu, so the app sidebar shrinks to an icon rail there. */
export function usePageSection(): PageSection | null {
    return pageSection(usePage().component);
}
