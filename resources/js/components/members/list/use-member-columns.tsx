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
        columnHelper.display({
            id: 'father_name',
            header: heading('father_name'),
            cell: ({ row }) => row.original.father_name || '-',
        }),
        columnHelper.display({
            id: 'mobile',
            header: heading('mobile'),
            cell: ({ row }) => row.original.mobile || '-',
        }),
        columnHelper.display({
            id: 'dob',
            header: heading('dob'),
            cell: ({ row }) => formatDate(row.original.dob, '-'),
        }),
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
            id: 'joining_date',
            header: heading('joining_date'),
            cell: ({ row }) => formatDate(row.original.joining_date, '-'),
        }),
        columnHelper.display({
            id: 'home_district',
            header: heading('home_district'),
            cell: ({ row }) => row.original.home_district?.name ?? '-',
        }),
        columnHelper.display({
            id: 'home_address',
            header: heading('home_address'),
            cell: ({ row }) => row.original.home_address || '-',
        }),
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
        columnHelper.display({ id: 'filler' }),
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
