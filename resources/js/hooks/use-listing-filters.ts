import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

type FilterValues = Record<string, string | string[] | null | undefined>;

/**
 * Adds filters as `filter[key]` query params (the shape the Spatie-style
 * controllers read). Empty values are dropped.
 */
export function appendFilters(params: URLSearchParams, values: FilterValues) {
    for (const [key, value] of Object.entries(values)) {
        if (Array.isArray(value)) {
            value.forEach((item) => params.append(`filter[${key}][]`, item));
            continue;
        }

        const text = (value ?? '').trim();

        if (text !== '') {
            params.set(`filter[${key}]`, text);
        }
    }
}

/** Listing URL for the given filters; always points at the first page. */
export function listingUrl(
    path: string,
    values: FilterValues,
    extraParams: Record<string, string> = {},
): string {
    const params = new URLSearchParams(extraParams);

    appendFilters(params, values);

    const query = params.toString();

    return query ? `${path}?${query}` : path;
}

/** Re-visits a listing when its filters change. */
export function useListingFilters(
    path: string,
    extraParams: Record<string, string> = {},
) {
    function visit(values: FilterValues) {
        router.get(
            listingUrl(path, values, extraParams),
            {},
            { replace: true, preserveScroll: true, preserveState: true },
        );
    }

    return {
        /** Re-visit with the current filters merged with `overrides`. */
        apply: (current: FilterValues, overrides: FilterValues = {}) =>
            visit({ ...current, ...overrides }),
        clear: () => visit({}),
    };
}

/**
 * Opens `<path>/print` in a new tab with the listing's current filters (and
 * the selected row ids, when any) so the print view shows what is on screen.
 * Columns are only for print views that let the user choose them beforehand.
 */
export function openPrintView(
    path: string,
    values: FilterValues,
    ids: (number | string)[] = [],
    columns: string[] = [],
) {
    const params = new URLSearchParams();

    appendFilters(params, values);
    ids.forEach((id) => params.append('ids[]', String(id)));
    columns.forEach((column) => params.append('columns[]', column));
    window.open(`${path}/print?${params.toString()}`, '_blank', 'noopener');
}

/**
 * Controlled search box that syncs from the URL filter and applies itself
 * 400ms after the user stops typing.
 */
export function useDebouncedSearch(
    current: string | null | undefined,
    onApply: (value: string) => void,
) {
    const [search, setSearch] = useState(current ?? '');
    const lastApplied = useRef(current ?? '');

    useEffect(() => {
        // Our own search coming back from the server must not overwrite what
        // the user typed meanwhile; only follow changes made elsewhere.
        if ((current ?? '') === lastApplied.current) {
            return;
        }

        lastApplied.current = current ?? '';
        setSearch(current ?? '');
    }, [current]);

    useEffect(() => {
        if (search.trim() === lastApplied.current) {
            return;
        }

        const timer = setTimeout(() => {
            lastApplied.current = search.trim();
            onApply(search.trim());
        }, 400);

        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    return [search, setSearch] as const;
}

/**
 * Search and filter state for short lists (Settings) that arrive complete and
 * are filtered in the browser.
 */
export function useLocalFilters() {
    const [query, setQuery] = useState('');
    const [values, setValues] = useState<Record<string, string | undefined>>(
        {},
    );

    return {
        query,
        setQuery,
        values,
        setValue: (key: string, value: string | undefined) =>
            setValues((current) => ({ ...current, [key]: value })),
        clear: () => {
            setQuery('');
            setValues({});
        },
        hasFilters: query !== '' || Object.values(values).some(Boolean),
    };
}

/** True when no option is picked or the row's value is the picked one. */
export function matchesOption(
    value: string | number | boolean | null | undefined,
    selected: string | undefined,
): boolean {
    return !selected || String(value ?? '') === selected;
}
