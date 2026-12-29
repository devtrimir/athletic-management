import { createContext, use } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useColumnTransition } from './use-column-transition';
import type { ColumnPhase } from './use-column-transition';
import { useColumnVisibility } from './use-column-visibility';

export type ListingColumn = {
    label: string;
    /** Heading in the column picker. */
    group?: string;
    /** Stays in view when scrolling sideways. Columns pinned left come first. */
    pinned?: 'left' | 'right';
    /** In px, for the position of the pinned columns after it. The others size themselves to their content. */
    width?: number;
    /** Always shown, so the user cannot hide it. */
    required?: boolean;
    /** Shown only after the user chooses it. */
    hiddenByDefault?: boolean;
    /** For text of different lengths, so that every row starts at the same place. Other columns are centered. */
    align?: 'left';
    headClass?: string;
};

/** By column id, in the order of the table. */
export type ListingColumns = Record<string, ListingColumn>;

/** A table whose columns the user can choose. The choice is saved under the name. */
export type ColumnChoice = { name: string; columns: ListingColumns };

export const SELECT_COLUMN = {
    label: 'Select all on page',
    width: 36,
    pinned: 'left',
    required: true,
} satisfies ListingColumn;

export const SERIAL_COLUMN = {
    label: 'S.No.',
    width: 56,
    pinned: 'left',
    required: true,
} satisfies ListingColumn;

export const ACTIONS_COLUMN = {
    label: 'Actions',
    pinned: 'right',
    required: true,
} satisfies ListingColumn;

type TableColumns = {
    columns: ListingColumns;
    /** Ids of the columns in the table now, also those that are still closing. */
    shownIds: string[];
    phaseOf: (columnId: string) => ColumnPhase;
    /** Offset (px) of each column that is pinned to the left. */
    offsets: Record<string, number>;
};

const NO_CHOICE: TableColumns = {
    columns: {},
    shownIds: [],
    phaseOf: () => undefined,
    offsets: {},
};

const TableColumnsContext = createContext(NO_CHOICE);

/** The offsets depend on the columns that are shown before each one. */
function leftOffsets(
    columns: ListingColumns,
    shownIds: string[],
    phaseOf: TableColumns['phaseOf'],
) {
    const offsets: Record<string, number> = {};
    let left = 0;

    for (const id of shownIds) {
        if (columns[id].pinned !== 'left') {
            continue;
        }

        offsets[id] = left;

        // The next column moves up while this one closes.
        if (phaseOf(id) !== 'leaving') {
            left += columns[id].width ?? 0;
        }
    }

    return offsets;
}

/** Tells every `ListingHead` and `ListingCell` inside it which columns are shown. */
export function TableColumnsProvider({
    name,
    columns,
    children,
}: ColumnChoice & { children: ReactNode }) {
    const { visibility } = useColumnVisibility(name, columns);
    const { rendered, phaseOf } = useColumnTransition(visibility);
    const shownIds = Object.keys(columns).filter((id) => rendered[id]);
    const offsets = leftOffsets(columns, shownIds, phaseOf);

    return (
        <TableColumnsContext value={{ columns, shownIds, phaseOf, offsets }}>
            {children}
        </TableColumnsContext>
    );
}

export function useTableColumns() {
    return use(TableColumnsContext);
}

/** For one heading or cell. Without an id, or in a table without a choice, it is always shown. */
export function useTableColumn(columnId: string | undefined) {
    const { columns, shownIds, phaseOf, offsets } = useTableColumns();
    const column = columnId === undefined ? undefined : columns[columnId];

    if (columnId === undefined || column === undefined) {
        return { isShown: true };
    }

    return {
        isShown: shownIds.includes(columnId),
        phase: phaseOf(columnId),
        pinned: column.pinned,
        align: column.align,
        pinStyle:
            column.pinned === 'left'
                ? pinnedStyle(offsets[columnId], column.width)
                : undefined,
    };
}

/**
 * Columns size themselves to their content, but the offset of a pinned column
 * needs the exact width of those before it. So these get a fixed width. The last
 * pinned column has none after it and can leave its width out.
 */
function pinnedStyle(left: number, width?: number): CSSProperties {
    return { left, width, minWidth: width, maxWidth: width };
}
