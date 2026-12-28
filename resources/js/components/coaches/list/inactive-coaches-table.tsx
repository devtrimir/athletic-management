import { createColumnHelper, useTable } from '@tanstack/react-table';
import type {
    OnChangeFn,
    RowSelectionState,
    SortingState,
} from '@tanstack/react-table';
import { MapPinned, ShieldCheck, UserCheck } from 'lucide-react';
import { useMemo } from 'react';
import {
    CoachIdentity,
    CoachPnoLink,
    CoachSportsCell,
    SelectionHeaderCheckbox,
    SelectionRowCheckbox,
} from '@/components/coaches/coach-table-cells';
import { coachTableFeatures } from '@/components/coaches/coach-table-features';
import { SortableHeaderLabel } from '@/components/coaches/coach-table-toolbar';
import { iconValue } from '@/components/data-table/table-primitives';
import { useTranslation } from '@/hooks/use-translation';
import { genderLabel } from '@/lib/gender';
import type { RankOption } from '@/lib/ranks';
import { statusLabel } from '@/lib/service-status';
import { CoachTableGrid } from './coach-table-grid';
import { detailColumns } from './detail-columns';
import { INACTIVE_COACHES_TABLE } from './table-columns';
import type { Coach, PaginatedCoaches } from './types';

const columnHelper = createColumnHelper<typeof coachTableFeatures, Coach>();

const heading = (id: keyof typeof INACTIVE_COACHES_TABLE.columns) =>
    INACTIVE_COACHES_TABLE.columns[id].label;

export function InactiveCoachesTable({
    coaches,
    ranks,
    hasActiveFilters,
    sorting,
    onSortingChange,
    rowSelection,
    onRowSelectionChange,
}: {
    coaches: PaginatedCoaches;
    ranks: RankOption[];
    hasActiveFilters: boolean;
    sorting: SortingState;
    onSortingChange: OnChangeFn<SortingState>;
    rowSelection: RowSelectionState;
    onRowSelectionChange: OnChangeFn<RowSelectionState>;
}) {
    const { t } = useTranslation();
    const columns = useMemo(
        () =>
            columnHelper.columns([
                columnHelper.display({
                    id: 'select',
                    enableHiding: false,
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
                            label={t('Select all')}
                        />
                    ),
                    cell: ({ row }) => (
                        <SelectionRowCheckbox
                            checked={row.getIsSelected()}
                            onCheckedChange={(checked) =>
                                row.toggleSelected(checked)
                            }
                            label={t('Select row')}
                        />
                    ),
                }),
                columnHelper.display({
                    id: 'sno',
                    enableHiding: false,
                    header: t(heading('sno')),
                    cell: ({ row }) => (coaches.from ?? 1) + row.index,
                }),
                columnHelper.accessor('full_name', {
                    id: 'full_name',
                    enableHiding: false,
                    header: ({ column }) => (
                        <SortableHeaderLabel
                            label={t(heading('full_name'))}
                            column={column}
                        />
                    ),
                    cell: ({ row }) => {
                        const coach = row.original;

                        return (
                            <CoachIdentity
                                id={coach.id}
                                name={coach.full_name}
                                rank={
                                    coach.rank_master?.name ??
                                    coach.rank_master?.short_name ??
                                    null
                                }
                                photoPath={coach.photo_path}
                                memberId={coach.member_id}
                                member={coach.member}
                            />
                        );
                    },
                }),
                columnHelper.accessor('pno', {
                    id: 'pno',
                    header: ({ column }) => (
                        <SortableHeaderLabel
                            label={t(heading('pno'))}
                            column={column}
                        />
                    ),
                    cell: ({ row }) => (
                        <CoachPnoLink
                            id={row.original.id}
                            pno={row.original.pno}
                        />
                    ),
                }),
                columnHelper.accessor('mobile', {
                    id: 'mobile',
                    enableSorting: false,
                    header: t(heading('mobile')),
                    cell: ({ getValue }) => getValue() ?? '-',
                }),
                columnHelper.accessor('email', {
                    id: 'email',
                    enableSorting: false,
                    header: t(heading('email')),
                    cell: ({ getValue }) => getValue() ?? '-',
                }),
                columnHelper.display({
                    id: 'gender',
                    header: t(heading('gender')),
                    cell: ({ row }) =>
                        iconValue(
                            UserCheck,
                            'text-fuchsia-600 dark:text-fuchsia-300',
                            row.original.gender &&
                                genderLabel(row.original.gender, t),
                        ),
                }),
                columnHelper.display({
                    id: 'blood_group',
                    header: t(heading('blood_group')),
                    cell: ({ row }) =>
                        iconValue(
                            ShieldCheck,
                            'text-rose-600 dark:text-rose-300',
                            row.original.blood_group,
                        ),
                }),
                ...detailColumns<Coach>((coach) => coach, ranks, t),
                columnHelper.display({
                    id: 'sports',
                    header: t(heading('sports')),
                    cell: ({ row }) => <CoachSportsCell coach={row.original} />,
                }),
                columnHelper.display({
                    id: 'nis',
                    header: t(heading('nis')),
                    cell: ({ row }) =>
                        row.original.nis_master?.name ??
                        row.original.nis_master?.short_name ??
                        '-',
                }),
                columnHelper.display({
                    id: 'status',
                    header: t(heading('status')),
                    cell: ({ row }) =>
                        row.original.coach_status
                            ? statusLabel(row.original.coach_status, t)
                            : '-',
                }),
                columnHelper.display({
                    id: 'posting',
                    header: t(heading('posting')),
                    cell: ({ row }) => {
                        const posting = [
                            row.original.unit?.name,
                            row.original.district?.name,
                        ]
                            .filter(Boolean)
                            .join(' - ');

                        return iconValue(
                            MapPinned,
                            'text-emerald-600 dark:text-emerald-300',
                            posting,
                        );
                    },
                }),
            ]),
        [t, coaches.from, ranks],
    );

    const table = useTable({
        features: coachTableFeatures,
        data: coaches.data,
        columns,
        getRowId: (row) => String(row.id),
        manualSorting: true,
        enableMultiSort: false,
        state: { sorting, rowSelection },
        onSortingChange,
        onRowSelectionChange,
    });

    return <CoachTableGrid table={table} hasActiveFilters={hasActiveFilters} />;
}
