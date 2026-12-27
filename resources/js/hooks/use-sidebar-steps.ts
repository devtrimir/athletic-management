import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { usePageSection } from '@/hooks/use-page-section';
import type { PageSection } from '@/hooks/use-page-section';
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
    const section = usePageSection();
    const [saved, setSaved] = useState(sidebarState);
    const [expandedSection, setExpandedSection] = useState<PageSection | null>(
        null,
    );

    // Every visit to a section with a side menu starts with the rail, even if it was expanded last time.
    if (expandedSection !== null && expandedSection !== section) {
        setExpandedSection(null);
    }

    // These sections only switch between rail and full, and never change the saved choice.
    if (section !== null) {
        const isExpanded = expandedSection === section;

        return {
            ...STEPS[isExpanded ? 'expanded' : 'rail-opening'],
            goToNext: () => setExpandedSection(isExpanded ? null : section),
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
