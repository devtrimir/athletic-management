import { useHttp } from '@inertiajs/react';
import { startTransition, useEffect, useState } from 'react';

/**
 * Loads the details for a quick-view panel each time it opens. A list that
 * loads again for every filter can keep its old data until the answer comes, and
 * start with the data the page was rendered with.
 */
export function useQuickViewData<T>(
    url: string | null,
    open: boolean,
    {
        keepOldData = false,
        initialData = null,
    }: { keepOldData?: boolean; initialData?: T | null } = {},
) {
    const [data, setData] = useState<T | null>(initialData);
    const [error, setError] = useState(false);
    const { get, processing } = useHttp<Record<string, never>, T>({});

    useEffect(() => {
        if (!open || url === null) {
            return;
        }

        // Another record may be opened before this one answers.
        let isCurrent = true;

        startTransition(() => {
            if (!keepOldData) {
                setData(null);
            }

            setError(false);
        });
        get(url)
            .then((response) => {
                if (isCurrent) {
                    setData(response);
                }
            })
            .catch(() => {
                // Every failure lands here; onError covers validation errors only.
                if (isCurrent) {
                    setData(null);
                    setError(true);
                }
            });

        return () => {
            isCurrent = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, url]);

    return { data, error, loading: processing };
}
