import { useEffect, useRef } from 'react';

/** Prints once when the page is opened with ?print=1, then clears it from the URL. */
export function useAutoPrint(print: () => void): void {
    const hasRun = useRef(false);

    useEffect(() => {
        const shouldPrint =
            new URLSearchParams(window.location.search).get('print') === '1';

        if (!shouldPrint || hasRun.current) {
            return;
        }

        hasRun.current = true;

        const timeoutId = window.setTimeout(() => {
            print();

            const params = new URLSearchParams(window.location.search);
            params.delete('print');
            params.delete('print_sections');
            const query = params.toString();
            window.history.replaceState(
                null,
                '',
                `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`,
            );
        }, 120);

        return () => window.clearTimeout(timeoutId);
    }, [print]);
}
