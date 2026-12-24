import { useHttp } from '@inertiajs/react';
import { startTransition, useEffect, useState } from 'react';

/** Loads the details for a quick-view panel each time it opens. */
export function useQuickViewData<T>(url: string | null, open: boolean) {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState(false);
    const { get, processing } = useHttp<Record<string, never>, T>({});

    useEffect(() => {
        if (!open || url === null) {
            return;
        }

        startTransition(() => {
            setData(null);
            setError(false);
        });
        get(url, {
            onSuccess: (response) => setData(response as unknown as T),
            onError: () => setError(true),
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, url]);

    return { data, error, loading: processing };
}
