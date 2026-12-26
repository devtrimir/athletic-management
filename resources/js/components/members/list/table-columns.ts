import type { ColumnPhase } from '@/components/data-table/use-column-transition';
import type { ColumnVisibility } from '@/components/data-table/use-column-visibility';

type MemberColumn = {
    label: string;
    /** In px. The column that takes the remaining space never gets narrower than this. */
    width: number;
    /** Stays in view when scrolling sideways. Pinned columns come first. */
    pinned?: boolean;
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
    name: { label: 'Name', width: 220, pinned: true, required: true },
    pno: { label: 'PNO', width: 100 },
    father_name: { label: "Father's name", width: 160, hiddenByDefault: true },
    mobile: { label: 'Mobile', width: 110, hiddenByDefault: true },
    dob: { label: 'Date of birth', width: 100, hiddenByDefault: true },
    blood_group: { label: 'Blood group', width: 90 },
    gender: { label: 'Gender', width: 90 },
    playable_sports: { label: 'Playable sports', width: 180 },
    category: { label: 'Category', width: 110 },
    level: { label: 'Level', width: 150 },
    joining_date: { label: 'Joining date', width: 130, hiddenByDefault: true },
    home_district: {
        label: 'Home district',
        width: 130,
        hiddenByDefault: true,
    },
    home_address: { label: 'Home address', width: 220, hiddenByDefault: true },
    status: { label: 'Status', width: 120, hiddenByDefault: true },
    posting: { label: 'Posting', width: 166 },
    /** Empty. Takes the remaining space while the posting is hidden. */
    filler: { label: '', width: 0, required: true },
    actions: { label: 'Actions', width: 110, required: true },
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

/** Widths and pinned positions, which depend on the columns that are shown. */
export function columnLayout(
    rendered: ColumnVisibility,
    phaseOf: (columnId: string) => ColumnPhase,
) {
    // One column must take the remaining space, or the browser widens all of
    // them and the pinned positions no longer match.
    const flexibleId = rendered.posting ? 'posting' : 'filler';
    const columns = COLUMN_LIST.filter(({ id, required }) =>
        id === 'filler' ? flexibleId === id : required || rendered[id],
    );
    const pinnedLeft: Record<string, number> = {};
    let minWidth = 0;

    for (const { id, width, pinned } of columns) {
        if (pinned) {
            pinnedLeft[id] = minWidth;
        }

        // A closing column no longer counts, so the table shrinks along with it.
        if (phaseOf(id) !== 'leaving') {
            minWidth += width;
        }
    }

    return {
        minWidth,
        pinnedLeft,
        columns: columns.map(({ id, width }) => ({
            id,
            width: id === flexibleId ? undefined : width,
        })),
        /** For the table library, which shows a column unless told otherwise. */
        tableVisibility: { ...rendered, filler: flexibleId === 'filler' },
    };
}
