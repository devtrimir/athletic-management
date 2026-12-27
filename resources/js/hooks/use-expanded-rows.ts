import { useState } from 'react';

/**
 * Table rows the user has opened. Call it above the table, so rows stay open
 * when a filter hides them for a while.
 */
export function useExpandedRows<Id extends string | number = string>() {
    const [openIds, setOpenIds] = useState<Id[]>([]);

    return {
        isExpanded: (id: Id) => openIds.includes(id),
        toggle: (id: Id) =>
            setOpenIds((current) =>
                current.includes(id)
                    ? current.filter((openId) => openId !== id)
                    : [...current, id],
            ),
    };
}

export type ExpandedRows = ReturnType<typeof useExpandedRows<string>>;
