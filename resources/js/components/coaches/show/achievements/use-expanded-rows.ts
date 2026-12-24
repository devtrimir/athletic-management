import { useState } from 'react';

/**
 * Tournaments and events the user has opened. Call it above the table, so they
 * stay open when a filter hides them or their tournament is closed.
 */
export function useExpandedRows() {
    const [openIds, setOpenIds] = useState<string[]>([]);

    return {
        isExpanded: (id: string) => openIds.includes(id),
        toggle: (id: string) =>
            setOpenIds((current) =>
                current.includes(id)
                    ? current.filter((openId) => openId !== id)
                    : [...current, id],
            ),
    };
}

export type ExpandedRows = ReturnType<typeof useExpandedRows>;
