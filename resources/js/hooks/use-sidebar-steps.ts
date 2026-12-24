import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { useIsSettingsPage } from '@/hooks/use-is-settings-page';
import type { SidebarState } from '@/types';

const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

type SidebarStep = {
    view: 'expanded' | 'rail' | 'hidden';
    next: SidebarState;
    /** What the button does at this step. */
    action: string;
};

/** Each click goes one step: full, icon rail, hidden, icon rail, full again. */
const STEPS: Record<SidebarState, SidebarStep> = {
    expanded: { view: 'expanded', next: 'rail', action: 'Shrink menu' },
    rail: { view: 'rail', next: 'hidden', action: 'Hide menu' },
    hidden: { view: 'hidden', next: 'rail-opening', action: 'Show menu' },
    'rail-opening': { view: 'rail', next: 'expanded', action: 'Expand menu' },
};

/**
 * Size of the app sidebar and what its button does next. The choice is saved
 * in a cookie, so the server can render the page with it.
 */
export function useSidebarSteps() {
    const { sidebarState } = usePage().props;
    const isSettings = useIsSettingsPage();
    const [saved, setSaved] = useState(sidebarState);
    const [isSettingsExpanded, setIsSettingsExpanded] = useState(false);

    // Every visit to Settings starts with the rail, even if it was expanded last time.
    if (!isSettings && isSettingsExpanded) {
        setIsSettingsExpanded(false);
    }

    // Settings only switches between rail and full, and never changes the saved choice.
    if (isSettings) {
        return {
            ...STEPS[isSettingsExpanded ? 'expanded' : 'rail-opening'],
            goToNext: () => setIsSettingsExpanded(!isSettingsExpanded),
        };
    }

    const step = STEPS[saved];

    return {
        ...step,
        goToNext: () => {
            setSaved(step.next);
            document.cookie = `sidebar_state=${step.next}; path=/; max-age=${COOKIE_MAX_AGE}`;
        },
    };
}
