import { useEffect, useState } from 'react';
import { todayIsoDate } from '@/lib/dates';

const CHECK_MS = 30_000;

/**
 * Today as YYYY-MM-DD. It follows the clock, because the server refuses a
 * record from a page that was left open past midnight with the old date.
 */
export function useToday(): string {
    const [today, setToday] = useState(todayIsoDate);

    useEffect(() => {
        const update = () => setToday(todayIsoDate());
        const timer = window.setInterval(update, CHECK_MS);

        // Phones stop the timer while the page is in the background.
        document.addEventListener('visibilitychange', update);

        return () => {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', update);
        };
    }, []);

    return today;
}
