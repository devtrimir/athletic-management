import { useEffect, useState } from 'react';
import { filterQuery } from './filters';
import type { ChangeLogFilters } from './filters';
import type { AuditEntry } from './types';

const PER_PAGE = 25;

type EntriesPage = { entries: AuditEntry[]; hasMore: boolean };

type LoadedEntries = EntriesPage & { url: string; page: number };

/** A page that fails to load counts as empty and as the last one. */
async function fetchPage(url: string, page: number): Promise<EntriesPage> {
    try {
        const response = await fetch(`${url}&page=${page}`);
        const payload = await response.json();

        return {
            entries: payload.data ?? [],
            hasMore: payload.meta?.has_more ?? false,
        };
    } catch {
        return { entries: [], hasMore: false };
    }
}

/**
 * Loads the change log page by page. Without an endpoint nothing is loaded.
 * What was loaded is kept with its address, so entries of earlier filters are
 * never shown for the current ones.
 */
export function useRemoteEntries(
    endpoint: string | undefined,
    filters: ChangeLogFilters,
) {
    const url = endpoint
        ? `${endpoint}?per_page=${PER_PAGE}&${filterQuery(filters)}`
        : null;
    const [loaded, setLoaded] = useState<LoadedEntries | null>(null);
    const [loadingMore, setLoadingMore] = useState(false);
    const current = loaded?.url === url ? loaded : null;

    useEffect(() => {
        if (!url) {
            return;
        }

        // The filters may change again before this page arrives.
        let isCurrent = true;

        fetchPage(url, 1).then((firstPage) => {
            if (isCurrent) {
                setLoaded({ ...firstPage, url, page: 1 });
            }
        });

        return () => {
            isCurrent = false;
        };
    }, [url]);

    async function loadMore() {
        if (!current) {
            return;
        }

        const page = current.page + 1;

        setLoadingMore(true);

        const next = await fetchPage(current.url, page);

        setLoaded((latest) =>
            latest === current
                ? {
                      ...current,
                      page,
                      entries: [...current.entries, ...next.entries],
                      hasMore: next.hasMore,
                  }
                : latest,
        );
        setLoadingMore(false);
    }

    return {
        entries: current?.entries,
        loading: url !== null && current === null,
        hasMore: current?.hasMore ?? false,
        loadingMore,
        loadMore,
    };
}
