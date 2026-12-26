import { router, usePage } from '@inertiajs/react';
import type { MonthFilters } from './types';

/**
 * The server sends the records of all months at once, so changing the month
 * needs no request. The choice is kept in the address, so that a reload and
 * the other tab keep it too.
 */
export function useSelectedMonth({
    month: defaultMonth,
    months,
}: MonthFilters) {
    const { url } = usePage();
    const chosenMonth = new URLSearchParams(queryOf(url)).get('month');
    const isOffered = months.some(({ value }) => value === chosenMonth);

    function selectMonth(month: string): void {
        router.replace({
            url: `${url.split('?')[0]}?month=${month}`,
            preserveScroll: true,
            preserveState: true,
        });
    }

    return [
        chosenMonth && isOffered ? chosenMonth : defaultMonth,
        selectMonth,
    ] as const;
}

/** "?month=2026-12", or an empty string when no month was chosen. */
export function queryOf(url: string): string {
    const start = url.indexOf('?');

    return start === -1 ? '' : url.slice(start);
}
