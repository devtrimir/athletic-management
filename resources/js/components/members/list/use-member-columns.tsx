import { usePage } from '@inertiajs/react';
import {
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
import { useTranslation } from '@/hooks/use-translation';
import { genderLabel } from '@/lib/gender';
import { normalizePlayerCategory } from '@/lib/player-category';
import { resolveRankLabel } from '@/lib/ranks';
import { levelLabel, memberProfileUrl } from './helpers';
import { MemberRowActions } from './member-row-actions';
import type {
    LevelOption,
    MasterOption,
    Member,
    MemberStatusScope,
} from './types';

export const membersTableFeatures = tableFeatures({ rowSelectionFeature });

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
            header: t('S.No.'),
            cell: ({ row }) => firstRowNumber + row.index,
        }),
        columnHelper.display({
            id: 'photo',
            header: t('Photo'),
            cell: ({ row }) => (
                <MemberAvatar
                    photoPath={row.original.photo_path}
                    name={row.original.full_name}
                />
            ),
        }),
        columnHelper.display({
            id: 'name',
            header: t('Name'),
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
            header: t('PNO'),
            cell: ({ row }) =>
                iconValue(
                    IdCard,
                    'text-sky-600 dark:text-sky-300',
                    row.original.pno,
                ),
        }),
        columnHelper.display({
            id: 'blood_group',
            header: t('Blood group'),
            cell: ({ row }) =>
                iconValue(
                    ShieldCheck,
                    'text-rose-600 dark:text-rose-300',
                    row.original.blood_group,
                ),
        }),
        columnHelper.display({
            id: 'gender',
            header: t('Gender'),
            cell: ({ row }) =>
                iconValue(
                    UserCheck,
                    'text-fuchsia-600 dark:text-fuchsia-300',
                    row.original.gender && genderLabel(row.original.gender, t),
                ),
        }),
        columnHelper.display({
            id: 'playable_sports',
            header: t('Playable sports'),
            cell: ({ row }) => <SportCell member={row.original} />,
        }),
        columnHelper.display({
            id: 'category',
            header: t('Category'),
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
            header: t('Level'),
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
            id: 'posting',
            header: t('Posting'),
            cell: ({ row }) =>
                iconValue(
                    MapPinned,
                    'text-emerald-600 dark:text-emerald-300',
                    postingLocation(row.original),
                ),
        }),
        columnHelper.display({
            id: 'actions',
            header: t('Actions'),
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
