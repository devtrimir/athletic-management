import { usePage } from '@inertiajs/react';
import {
    columnVisibilityFeature,
    createColumnHelper,
    rowSelectionFeature,
    tableFeatures,
} from '@tanstack/react-table';
import { IdCard, MapPinned, ShieldCheck, UserCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
    IconText,
    SelectionHeaderCheckbox,
    SelectionRowCheckbox,
} from '@/components/data-table/table-primitives';
import {
    CategoryBadge,
    LevelBadge,
    MemberAvatar,
    MemberIdentity,
    SportCell,
    postingLocation,
} from '@/components/members/member-table-cells';
import { statusLabel } from '@/components/members/show/helpers';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { genderLabel } from '@/lib/gender';
import { normalizePlayerCategory } from '@/lib/player-category';
import { resolveRankLabel } from '@/lib/ranks';
import { levelLabel, memberProfileUrl } from './helpers';
import { MedalsCell, TeamCell } from './linked-record-cells';
import { MemberRowActions } from './member-row-actions';
import { MEMBER_COLUMNS } from './table-columns';
import type { MemberColumnId } from './table-columns';
import type {
    LevelOption,
    MasterOption,
    Member,
    MemberStatusScope,
} from './types';

export const membersTableFeatures = tableFeatures({
    columnVisibilityFeature,
    rowSelectionFeature,
});

const columnHelper = createColumnHelper<typeof membersTableFeatures, Member>();

function iconValue(
    icon: LucideIcon,
    iconClassName: string,
    value: string | null | undefined,
) {
    return value ? (
        <IconText icon={icon} iconClassName={iconClassName}>
            {value}
        </IconText>
    ) : (
        '-'
    );
}

function textColumn(
    id:
        | 'member_code'
        | 'father_name'
        | 'mobile'
        | 'caste'
        | 'appointment'
        | 'home_address'
        | 'other_notes',
    header: string,
) {
    return columnHelper.display({
        id,
        header,
        cell: ({ row }) => row.original[id] || '-',
    });
}

function dateColumn(
    id: 'dob' | 'team_since' | 'joining_date' | 'promotion_date',
    header: string,
) {
    return columnHelper.display({
        id,
        header,
        cell: ({ row }) => formatDate(row.original[id], '-'),
    });
}

/**
 * Columns of the members list. This is a hook so that the React Compiler keeps
 * each cell function while its own values stay the same. A new cell function
 * remounts its cells, which would close an open row dialog on every reload.
 */
export function useMemberColumns({
    firstRowNumber,
    ranks,
    levels,
    statusScope,
    onQuickView,
}: {
    firstRowNumber: number;
    ranks: MasterOption[];
    levels: LevelOption[];
    statusScope: MemberStatusScope;
    onQuickView: (id: number) => void;
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props;
    const heading = (id: MemberColumnId) => t(MEMBER_COLUMNS[id].label);

    return columnHelper.columns([
        columnHelper.display({
            id: 'select',
            header: ({ table }) => (
                <SelectionHeaderCheckbox
                    checked={table.getIsAllPageRowsSelected()}
                    indeterminate={
                        !table.getIsAllPageRowsSelected() &&
                        table.getIsSomePageRowsSelected()
                    }
                    onCheckedChange={(checked) =>
                        table.toggleAllPageRowsSelected(checked)
                    }
                    label={t('Select all on page')}
                />
            ),
            cell: ({ row }) => (
                <SelectionRowCheckbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(checked) => row.toggleSelected(checked)}
                    label={t('Select row')}
                />
            ),
        }),
        columnHelper.display({
            id: 'sno',
            header: heading('sno'),
            cell: ({ row }) => firstRowNumber + row.index,
        }),
        columnHelper.display({
            id: 'photo',
            header: heading('photo'),
            cell: ({ row }) => (
                <MemberAvatar
                    photoPath={row.original.photo_path}
                    name={row.original.full_name}
                />
            ),
        }),
        columnHelper.display({
            id: 'name',
            header: heading('name'),
            cell: ({ row }) => (
                <MemberIdentity
                    name={row.original.full_name}
                    rankLabel={resolveRankLabel(
                        row.original.rank,
                        ranks,
                        locale,
                    )}
                />
            ),
        }),
        columnHelper.display({
            id: 'pno',
            header: heading('pno'),
            cell: ({ row }) =>
                iconValue(
                    IdCard,
                    'text-sky-600 dark:text-sky-300',
                    row.original.pno,
                ),
        }),
        textColumn('member_code', heading('member_code')),
        textColumn('father_name', heading('father_name')),
        textColumn('mobile', heading('mobile')),
        dateColumn('dob', heading('dob')),
        columnHelper.display({
            id: 'blood_group',
            header: heading('blood_group'),
            cell: ({ row }) =>
                iconValue(
                    ShieldCheck,
                    'text-rose-600 dark:text-rose-300',
                    row.original.blood_group,
                ),
        }),
        columnHelper.display({
            id: 'gender',
            header: heading('gender'),
            cell: ({ row }) =>
                iconValue(
                    UserCheck,
                    'text-fuchsia-600 dark:text-fuchsia-300',
                    row.original.gender && genderLabel(row.original.gender, t),
                ),
        }),
        textColumn('caste', heading('caste')),
        columnHelper.display({
            id: 'playable_sports',
            header: heading('playable_sports'),
            cell: ({ row }) => <SportCell member={row.original} />,
        }),
        columnHelper.display({
            id: 'category',
            header: heading('category'),
            cell: ({ row }) => (
                <CategoryBadge
                    category={row.original.player_category}
                    normalizedKey={normalizePlayerCategory(
                        row.original.player_category,
                    )}
                />
            ),
        }),
        columnHelper.display({
            id: 'level',
            header: heading('level'),
            cell: ({ row }) => (
                <LevelBadge
                    level={row.original.player_level}
                    label={levelLabel(
                        row.original.player_level,
                        levels,
                        locale,
                    )}
                />
            ),
        }),
        columnHelper.display({
            id: 'team',
            header: heading('team'),
            cell: ({ row }) => <TeamCell team={row.original.team} />,
        }),
        dateColumn('team_since', heading('team_since')),
        columnHelper.display({
            id: 'coaches',
            header: heading('coaches'),
            cell: ({ row }) => row.original.coaches.join(', ') || '-',
        }),
        columnHelper.display({
            id: 'external_coaches',
            header: heading('external_coaches'),
            cell: ({ row }) => row.original.external_coaches.join(', ') || '-',
        }),
        columnHelper.display({
            id: 'medals',
            header: heading('medals'),
            cell: ({ row }) => <MedalsCell medals={row.original.medals} />,
        }),
        dateColumn('joining_date', heading('joining_date')),
        columnHelper.display({
            id: 'initial_rank',
            header: heading('initial_rank'),
            cell: ({ row }) =>
                resolveRankLabel(row.original.initial_rank, ranks, locale) ||
                '-',
        }),
        dateColumn('promotion_date', heading('promotion_date')),
        textColumn('appointment', heading('appointment')),
        columnHelper.display({
            id: 'home_district',
            header: heading('home_district'),
            cell: ({ row }) => row.original.home_district?.name ?? '-',
        }),
        textColumn('home_address', heading('home_address')),
        columnHelper.display({
            id: 'status',
            header: heading('status'),
            cell: ({ row }) => statusLabel(row.original.current_status, t),
        }),
        columnHelper.display({
            id: 'posting',
            header: heading('posting'),
            cell: ({ row }) =>
                iconValue(
                    MapPinned,
                    'text-emerald-600 dark:text-emerald-300',
                    postingLocation(row.original),
                ),
        }),
        textColumn('other_notes', heading('other_notes')),
        columnHelper.display({
            id: 'actions',
            header: heading('actions'),
            cell: ({ row }) => (
                <MemberRowActions
                    member={row.original}
                    profileUrl={memberProfileUrl(row.original, statusScope)}
                    onQuickView={onQuickView}
                />
            ),
        }),
    ]);
}
