import { useState } from 'react';

const VIEW_MODES = ['timeline', 'table', 'compact'] as const;

export type ViewMode = (typeof VIEW_MODES)[number];

function isViewMode(value: string | null): value is ViewMode {
    return VIEW_MODES.some((mode) => mode === value);
}

/** The chosen view, remembered in the browser under `storageKey`. */
export function useViewMode(storageKey: string) {
    const [view, setView] = useState<ViewMode>(() => {
        // The server renders the page too and has no localStorage.
        if (typeof window === 'undefined') {
            return 'timeline';
        }

        const stored = localStorage.getItem(storageKey);

        return isViewMode(stored) ? stored : 'timeline';
    });

    function changeView(value: string) {
        // Clicking the active button sends an empty value.
        if (isViewMode(value)) {
            setView(value);
            localStorage.setItem(storageKey, value);
        }
    }

    return { view, changeView };
}
