import { createColumnHelper } from '@tanstack/react-table';
import type { Row } from '@tanstack/react-table';
import { MapPinned, ShieldCheck, UserCheck } from 'lucide-react';
import { useMemo } from 'react';
import {
    CoachIdentity,
    CoachPnoLink,
    SelectionHeaderCheckbox,
    SelectionRowCheckbox,
} from '@/components/coaches/coach-table-cells';
import type { CoachTableFeatures } from '@/components/coaches/coach-table-features';
import { iconValue } from '@/components/data-table/table-primitives';
import { useTranslation } from '@/hooks/use-translation';
import { genderLabel } from '@/lib/gender';
import type { RankOption } from '@/lib/ranks';
import { detailColumns } from './detail-columns';
import { ACTIVE_COACHES_TABLE } from './table-columns';
import type { TeamCoachRow } from './types';

const columnHelper = createColumnHelper<CoachTableFeatures, TeamCoachRow>();

const heading = (id: keyof typeof ACTIVE_COACHES_TABLE.columns) =>
    ACTIVE_COACHES_TABLE.columns[id].label;

/** Joins the serial number, sport and team cells of the coaches of one team. */
function sameGroup({
    row,
    previousRow,
}: {
    row: Row<CoachTableFeatures, TeamCoachRow>;
    previousRow: Row<CoachTableFeatures, TeamCoachRow>;
}) {
    return row.original.groupKey === previousRow.original.groupKey;
}

export function useActiveCoachColumns(ranks: RankOption[]) {
    const { t } = useTranslation();

    return useMemo(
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
                    enableSorting: false,
                    header: t(heading('sno')),
                    spanRows: sameGroup,
                    cell: ({ row }) => row.original.serialNumber,
                }),
                columnHelper.display({
                    id: 'sport',
                    enableHiding: false,
                    header: t(heading('sport')),
                    spanRows: sameGroup,
                    cell: ({ row }) => row.original.sport,
                }),
                columnHelper.display({
                    id: 'team',
                    enableHiding: false,
                    header: t(heading('team')),
                    spanRows: sameGroup,
                    cell: ({ row }) => row.original.team,
                }),
                columnHelper.accessor('full_name', {
                    id: 'full_name',
                    enableHiding: false,
                    enableSorting: false,
                    header: t(heading('full_name')),
                    cell: ({ row }) => {
                        const coach = row.original;

                        return (
                            <CoachIdentity
                                id={coach.id}
                                name={coach.full_name}
                                rank={coach.rank}
                                photoPath={coach.photo_path}
                                memberId={coach.member_id}
                                member={coach.member}
                            />
                        );
                    },
                }),
                columnHelper.accessor('pno', {
                    id: 'pno',
                    enableSorting: false,
                    header: t(heading('pno')),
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
                ...detailColumns<TeamCoachRow>(
                    (coach) => coach.details,
                    ranks,
                    t,
                ),
                columnHelper.accessor('role', {
                    id: 'role',
                    enableSorting: false,
                    header: t(heading('role')),
                    cell: ({ getValue }) => getValue(),
                }),
                columnHelper.display({
                    id: 'nis',
                    header: t(heading('nis')),
                    cell: ({ row }) => row.original.nis_master_name || '-',
                }),
                columnHelper.display({
                    id: 'posting',
                    header: t(heading('posting')),
                    cell: ({ row }) =>
                        iconValue(
                            MapPinned,
                            'text-emerald-600 dark:text-emerald-300',
                            row.original.posting,
                        ),
                }),
            ]),
        [t, ranks],
    );
}
