import type { ColumnPhase } from '@/components/data-table/use-column-transition';
import type { ColumnVisibility } from '@/components/data-table/use-column-visibility';

type MemberColumn = {
    label: string;
    /** Heading in the column picker. */
    group?: string;
    /** Stays in view when scrolling sideways. Pinned columns come first. */
    pinned?: boolean;
    /** In px, for the position of the pinned columns after it. */
    width?: number;
    /** Always shown, so the user cannot hide it. */
    required?: boolean;
    /** Shown only after the user chooses it. */
    hiddenByDefault?: boolean;
};

const PERSONAL = 'Personal information';
const SERVICE = 'Service information';
const SPORT = 'Sport details';

/** Columns of the members list, in the order of the table. */
export const MEMBER_COLUMNS = {
    select: {
        label: 'Select all on page',
        width: 36,
        pinned: true,
        required: true,
    },
    sno: { label: 'S.No.', width: 56, pinned: true, required: true },
    photo: { label: 'Photo', group: PERSONAL, width: 60, pinned: true },
    name: { label: 'Name', pinned: true, required: true },
    pno: { label: 'PNO', group: SERVICE },
    member_code: {
        label: 'Member code',
        group: SERVICE,
        hiddenByDefault: true,
    },
    father_name: {
        label: "Father's name",
        group: PERSONAL,
        hiddenByDefault: true,
    },
    mobile: { label: 'Mobile', group: PERSONAL, hiddenByDefault: true },
    dob: { label: 'Date of birth', group: PERSONAL, hiddenByDefault: true },
    blood_group: { label: 'Blood group', group: PERSONAL },
    gender: { label: 'Gender', group: PERSONAL },
    caste: { label: 'Caste', group: PERSONAL, hiddenByDefault: true },
    playable_sports: { label: 'Playable sports', group: SPORT },
    category: { label: 'Category', group: SPORT },
    level: { label: 'Level', group: SPORT },
    team: { label: 'Team', group: SPORT, hiddenByDefault: true },
    team_since: { label: 'Team since', group: SPORT, hiddenByDefault: true },
    coaches: { label: 'Coach', group: SPORT, hiddenByDefault: true },
    external_coaches: {
        label: 'External coach',
        group: SPORT,
        hiddenByDefault: true,
    },
    medals: { label: 'Medals', group: SPORT, hiddenByDefault: true },
    joining_date: {
        label: 'Joining date',
        group: SERVICE,
        hiddenByDefault: true,
    },
    initial_rank: {
        label: 'Initial rank',
        group: SERVICE,
        hiddenByDefault: true,
    },
    promotion_date: {
        label: 'Promotion date',
        group: SERVICE,
        hiddenByDefault: true,
    },
    appointment: {
        label: 'Appointment',
        group: SERVICE,
        hiddenByDefault: true,
    },
    home_district: {
        label: 'Home district',
        group: PERSONAL,
        hiddenByDefault: true,
    },
    home_address: {
        label: 'Home address',
        group: PERSONAL,
        hiddenByDefault: true,
    },
    status: { label: 'Status', group: SERVICE, hiddenByDefault: true },
    posting: { label: 'Posting', group: SERVICE },
    other_notes: {
        label: 'Other notes',
        group: PERSONAL,
        hiddenByDefault: true,
    },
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
