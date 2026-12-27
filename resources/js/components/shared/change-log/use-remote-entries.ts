import { useEffect, useState } from 'react';
import { filterQuery } from './filters';
import type { ChangeLogFilters, FilterChoices } from './filters';
import type { AuditEntry } from './types';

const PER_PAGE = 25;

type EntriesPage = {
    entries: AuditEntry[];
    hasMore: boolean;
    choices: FilterChoices;
};

type LoadedEntries = Omit<EntriesPage, 'choices'> & {
    url: string;
    page: number;
    failed: boolean;
};

/** Null when the page could not be loaded. */
async function fetchPage(
    url: string,
    page: number,
): Promise<EntriesPage | null> {
    try {
        const response = await fetch(`${url}&page=${page}`, {
            headers: { Accept: 'application/json' },
        });

        if (!response.ok) {
            return null;
        }

        const payload = await response.json();

        return {
            entries: payload.data,
            hasMore: payload.meta.has_more,
            choices: payload.meta.choices,
        };
    } catch {
        return null;
    }
}

/** After a failed page the loaded entries stay, and "Load more" tries that page again. */
function withNextPage(
    loaded: LoadedEntries,
    next: EntriesPage | null,
): LoadedEntries {
    if (!next) {
        return { ...loaded, failed: true };
    }

    return {
        ...loaded,
        page: loaded.page + 1,
        entries: [...loaded.entries, ...next.entries],
        hasMore: next.hasMore,
        failed: false,
    };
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
    // Kept while other filters load, so the filter lists do not empty.
    const [choices, setChoices] = useState<FilterChoices>();
    const [loadingMore, setLoadingMore] = useState(false);
    const current = loaded?.url === url ? loaded : null;

    useEffect(() => {
        if (!url) {
            return;
        }

        // The filters may change again before this page arrives.
        let isCurrent = true;

        fetchPage(url, 1).then((firstPage) => {
            if (!isCurrent) {
                return;
            }

            setLoaded({
                url,
                page: 1,
                entries: firstPage?.entries ?? [],
                hasMore: firstPage?.hasMore ?? false,
                failed: firstPage === null,
            });

            if (firstPage) {
                setChoices(firstPage.choices);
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

        setLoadingMore(true);

        const next = await fetchPage(current.url, current.page + 1);

        setLoaded((latest) =>
            latest === current ? withNextPage(current, next) : latest,
        );
        setLoadingMore(false);
    }

    return {
        entries: current?.entries,
        choices,
        loading: url !== null && current === null,
        failed: current?.failed ?? false,
        hasMore: current?.hasMore ?? false,
        loadingMore,
        loadMore,
    };
}
