import { usePage } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';
import { readCookie, saveCookie } from '@/lib/cookies';

const COOKIE_NAME = 'section_menu';

/** The browser does not report changes of a cookie, so this file does. */
const CHANGE_EVENT = 'section-menu-change';

function subscribe(onChange: () => void) {
    window.addEventListener(CHANGE_EVENT, onChange);

    return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

function isSavedAsRail(): boolean {
    return readCookie(COOKIE_NAME) === 'rail';
}

/**
 * Whether the side menus of the sections show only their icons. It is one
 * choice for all sections, saved in a cookie so the server can render the page
 * with it. On small screens the menus always show their texts.
 */
export function useSectionMenuRail() {
    const { isSectionMenuRail } = usePage().props;
    const isRail = useSyncExternalStore(
        subscribe,
        isSavedAsRail,
        () => isSectionMenuRail,
    );

    function toggleRail(): void {
        saveCookie(COOKIE_NAME, isRail ? 'full' : 'rail');
        window.dispatchEvent(new Event(CHANGE_EVENT));
    }

    return { isRail, toggleRail };
}
