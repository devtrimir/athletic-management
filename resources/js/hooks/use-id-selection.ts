import { useState } from 'react';

export type IdSelection = {
    ids: Set<number>;
    toggle: (id: number) => void;
    toggleAll: (visibleIds: number[]) => void;
    /** Like toggleAll, but keeps the ids ticked on other pages. */
    togglePage: (visibleIds: number[]) => void;
    remove: (id: number) => void;
    replace: (ids: number[]) => void;
    clear: () => void;
};

/** Ids ticked in a table or list. */
export function useIdSelection(): IdSelection {
    const [ids, setIds] = useState<Set<number>>(new Set());

    function toggle(id: number) {
        setIds((previous) => {
            const next = new Set(previous);

            if (!next.delete(id)) {
                next.add(id);
            }

            return next;
        });
    }

    return {
        ids,
        toggle,
        toggleAll: (visibleIds) => {
            const allSelected = visibleIds.every((id) => ids.has(id));
            setIds(new Set(allSelected ? [] : visibleIds));
        },
        togglePage: (visibleIds) => {
            const allSelected = visibleIds.every((id) => ids.has(id));
            const otherPages = [...ids].filter(
                (id) => !visibleIds.includes(id),
            );
            setIds(new Set(allSelected ? otherPages : [...ids, ...visibleIds]));
        },
        remove: (id) =>
            setIds(
                (previous) =>
                    new Set([...previous].filter((other) => other !== id)),
            ),
        replace: (nextIds) => setIds(new Set(nextIds)),
        clear: () => setIds(new Set()),
    };
}

/** State of the "select all" checkbox for the rows on screen. */
export function headerCheckedState(
    visibleIds: number[],
    selectedIds: Set<number>,
): boolean | 'indeterminate' {
    const selectedCount = visibleIds.filter((id) => selectedIds.has(id)).length;

    if (selectedCount === 0) {
        return false;
    }

    return selectedCount === visibleIds.length ? true : 'indeterminate';
}
