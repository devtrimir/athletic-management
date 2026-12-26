import { usePage } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';
import type { ListingColumns } from './table-columns';

/** Whether a column is shown, by column id. */
export type ColumnVisibility = Record<string, boolean>;

/** Per table, the ids of the columns whose setting differs from the default. */
type ChangedColumns = Record<string, string[]>;

const COOKIE_NAME = 'table_columns';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** The browser does not report changes of a cookie, so this file does. */
const CHANGE_EVENT = 'table-columns-change';

function subscribe(onChange: () => void) {
    window.addEventListener(CHANGE_EVENT, onChange);

    return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

function readCookie(): string | null {
    const prefix = `${COOKIE_NAME}=`;
    const cookie = document.cookie
        .split('; ')
        .find((entry) => entry.startsWith(prefix));

    return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null;
}

/** A value that cannot be read is ignored, so the tables fall back to their defaults. */
function parseChanges(value: string | null): ChangedColumns {
    try {
        return JSON.parse(value ?? '{}') ?? {};
    } catch {
        return {};
    }
}

function saveChanges(changes: ChangedColumns) {
    const value = encodeURIComponent(JSON.stringify(changes));

    document.cookie = `${COOKIE_NAME}=${value}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * The columns the user chose for one table. The choice is saved in a cookie, so
 * the server renders the page with it and nothing jumps after a reload.
 */
export function useColumnVisibility(
    tableName: string,
    columns: ListingColumns,
) {
    const { tableColumns } = usePage().props;
    const saved = useSyncExternalStore(
        subscribe,
        readCookie,
        () => tableColumns,
    );
    const changes = parseChanges(saved);
    const savedIds = changes[tableName];
    // A column that was removed or became required since then cannot be chosen any more.
    const changedIds = (Array.isArray(savedIds) ? savedIds : []).filter(
        (id) => columns[id] && !columns[id].required,
    );
    const visibility: ColumnVisibility = Object.fromEntries(
        Object.entries(columns).map(([id, { hiddenByDefault = false }]) => [
            id,
            changedIds.includes(id) ? hiddenByDefault : !hiddenByDefault,
        ]),
    );

    function setColumnVisible(columnId: string, visible: boolean) {
        const others = changedIds.filter((id) => id !== columnId);
        const isDefault =
            visible !== Boolean(columns[columnId].hiddenByDefault);

        saveChanges({
            ...changes,
            [tableName]: isDefault ? others : [...others, columnId],
        });
    }

    return {
        visibility,
        isDefault: changedIds.length === 0,
        setColumnVisible,
        resetColumns: () => saveChanges({ ...changes, [tableName]: [] }),
    };
}
