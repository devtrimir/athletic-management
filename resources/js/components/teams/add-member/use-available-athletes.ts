import { useEffect, useState } from 'react';
import type { MemberOption } from '@/components/member-picker';

const NO_ATHLETES: MemberOption[] = [];

/** Loads the athletes at this address, and again whenever it changes. */
export function useAvailableAthletes(url: string, delay: number) {
    const [loaded, setLoaded] = useState({
        url: '',
        athletes: NO_ATHLETES,
        failed: false,
    });

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const response = await fetch(url, {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error(`Request failed: ${response.status}`);
                }

                const { data } = (await response.json()) as {
                    data?: MemberOption[];
                };

                setLoaded({
                    url,
                    athletes: data ?? NO_ATHLETES,
                    failed: false,
                });
            } catch {
                // A newer request replaced this one, so its answer decides.
                if (controller.signal.aborted) {
                    return;
                }

                // Keeps the athletes that were already on screen.
                setLoaded(({ athletes }) => ({ url, athletes, failed: true }));
            }
        }

        const timer = setTimeout(load, delay);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [url, delay]);

    return {
        athletes: loaded.athletes,
        loading: loaded.url !== url,
        failed: loaded.failed,
    };
}
