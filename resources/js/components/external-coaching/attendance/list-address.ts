import { router, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { index } from '@/actions/App/Http/Controllers/ExternalTrainingAttendanceController';

const LIST_URL_KEY = 'external-attendance-list-url';

/** Remembers where the review was opened from: the list with its filters, or the page of an athlete. */
export function useRememberListAddress(): void {
    const { url } = usePage();

    useEffect(() => {
        sessionStorage.setItem(LIST_URL_KEY, url);
    }, [url]);
}

/** Opens that page as it was left, however many records were reviewed since. */
export function backToList(): void {
    router.visit(sessionStorage.getItem(LIST_URL_KEY) ?? index.url());
}
