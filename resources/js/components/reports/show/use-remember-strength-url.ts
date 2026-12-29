import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { STRENGTH } from './types';

/** Session storage key for the tab and filters of the Strength Report that was open last. */
export const STRENGTH_URL_KEY = 'strength_report_url';

/**
 * Remembers the Strength Report as it is open now. The list of names has filters
 * of its own, so its address cannot tell which ones the numbers had.
 */
export function useRememberStrengthUrl(reportKey: string): void {
    const { url } = usePage();

    useEffect(() => {
        if (reportKey === STRENGTH) {
            sessionStorage.setItem(STRENGTH_URL_KEY, url);
        }
    }, [reportKey, url]);
}
