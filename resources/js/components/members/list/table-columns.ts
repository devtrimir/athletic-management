import type { ColumnPhase } from '@/components/data-table/use-column-transition';
import type { ColumnVisibility } from '@/components/data-table/use-column-visibility';

type MemberColumn = {
    label: string;
    /** Stays in view when scrolling sideways. Pinned columns come first. */
    pinned?: boolean;
    /** In px, for the position of the pinned columns after it. */
    width?: number;
    /** Always shown, so the user cannot hide it. */
    required?: boolean;
    /** Shown only after the user chooses it. */
    hiddenByDefault?: boolean;
};

/** Columns of the members list, in the order of the table. */
export const MEMBER_COLUMNS = {
    select: {
        label: 'Select all on page',
        width: 36,
        pinned: true,
        required: true,
    },
    sno: { label: 'S.No.', width: 44, pinned: true, required: true },
    photo: { label: 'Photo', width: 44, pinned: true },
    name: { label: 'Name', pinned: true, required: true },
    pno: { label: 'PNO' },
    father_name: { label: "Father's name", hiddenByDefault: true },
    mobile: { label: 'Mobile', hiddenByDefault: true },
    dob: { label: 'Date of birth', hiddenByDefault: true },
    blood_group: { label: 'Blood group' },
    gender: { label: 'Gender' },
    playable_sports: { label: 'Playable sports' },
    category: { label: 'Category' },
    level: { label: 'Level' },
    joining_date: { label: 'Joining date', hiddenByDefault: true },
    home_district: {
        label: 'Home district',
        hiddenByDefault: true,
    },
    home_address: { label: 'Home address', hiddenByDefault: true },
    status: { label: 'Status', hiddenByDefault: true },
    posting: { label: 'Posting' },
    actions: { label: 'Actions', required: true },
} satisfies Record<string, MemberColumn>;

export type MemberColumnId = keyof typeof MEMBER_COLUMNS;

const COLUMN_LIST = Object.entries<MemberColumn>(MEMBER_COLUMNS).map(
    ([id, column]) => ({ id, ...column }),
);

/** The columns a user may show or hide. */
export const OPTIONAL_COLUMNS = COLUMN_LIST.filter(
    (column) => !column.required,
);

export const DEFAULT_VISIBILITY: ColumnVisibility = Object.fromEntries(
    OPTIONAL_COLUMNS.map(({ id, hiddenByDefault }) => [id, !hiddenByDefault]),
);

/** Positions of the pinned columns, which depend on the ones that are shown. */
export function pinnedColumns(
    rendered: ColumnVisibility,
    phaseOf: (columnId: string) => ColumnPhase,
) {
    const positions: Record<string, { left: number; width?: number }> = {};
    let left = 0;

    for (const { id, pinned, required, width } of COLUMN_LIST) {
        if (!pinned || !(required || rendered[id])) {
            continue;
        }

        positions[id] = { left, width };

        // The next column moves up while this one closes.
        if (phaseOf(id) !== 'leaving') {
            left += width ?? 0;
        }
    }

    return positions;
}
