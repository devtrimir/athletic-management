import { useState } from 'react';

/**
 * The server sends the records of all months at once, so changing the month
 * needs no request. The address follows, so a reload keeps the month.
 */
export function useSelectedMonth(initialMonth: string) {
    const [month, setMonth] = useState(initialMonth);

    function selectMonth(nextMonth: string): void {
        setMonth(nextMonth);
        window.history.replaceState(
            window.history.state,
            '',
            `${window.location.pathname}?month=${nextMonth}`,
        );
    }

    return [month, selectMonth] as const;
}
