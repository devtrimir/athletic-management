import { useEffect, useRef } from 'react';

/** On a phone the tabs are one row to swipe. Keeps the open tab in view when it changes. */
export function useActiveTabInView() {
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const list = listRef.current;

        if (!list) {
            return;
        }

        function showActiveTab(): void {
            const tab = list?.querySelector<HTMLElement>(
                '[role=tab][data-state=active]',
            );

            if (list && tab) {
                // Not scrollIntoView, because that would also move the page.
                list.scrollLeft =
                    tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
            }
        }

        const observer = new MutationObserver(showActiveTab);

        showActiveTab();
        observer.observe(list, {
            subtree: true,
            attributeFilter: ['data-state'],
        });

        return () => observer.disconnect();
    }, []);

    return listRef;
}
