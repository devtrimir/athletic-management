import { createColumnHelper } from '@tanstack/react-table';
import type { Row } from '@tanstack/react-table';
import { MapPinned } from 'lucide-react';
import { useMemo } from 'react';
import {
    CoachIdentity,
    CoachPnoLink,
    IconText,
    SelectionHeaderCheckbox,
    SelectionRowCheckbox,
} from '@/components/coaches/coach-table-cells';
import type { CoachTableFeatures } from '@/components/coaches/coach-table-features';
import { useTranslation } from '@/hooks/use-translation';
import type { TeamCoachRow } from './types';

const columnHelper = createColumnHelper<CoachTableFeatures, TeamCoachRow>();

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

export function useActiveCoachColumns() {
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
                    header: t('S.No.'),
                    spanRows: sameGroup,
                    cell: ({ row }) => row.original.serialNumber,
                }),
                columnHelper.display({
                    id: 'sport',
                    enableHiding: false,
                    header: t('Sport'),
                    spanRows: sameGroup,
                    cell: ({ row }) => row.original.sport,
                }),
                columnHelper.display({
                    id: 'team',
                    enableHiding: false,
                    header: t('Team'),
                    spanRows: sameGroup,
                    cell: ({ row }) => row.original.team,
                }),
                columnHelper.accessor('full_name', {
                    id: 'full_name',
                    enableHiding: false,
                    enableSorting: false,
                    header: t('Coach'),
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
                    header: t('PNO'),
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
                    header: t('Mobile'),
                    cell: ({ getValue }) => getValue() ?? '-',
                }),
                columnHelper.accessor('role', {
                    id: 'role',
                    enableSorting: false,
                    header: t('Role'),
                    cell: ({ getValue }) => getValue(),
                }),
                columnHelper.display({
                    id: 'nis',
                    header: t('NIS info'),
                    cell: ({ row }) => row.original.nis_master_name || '-',
                }),
                columnHelper.display({
                    id: 'posting',
                    header: t('Posting'),
                    cell: ({ row }) =>
                        row.original.posting ? (
                            <IconText
                                icon={MapPinned}
                                iconClassName="text-emerald-600 dark:text-emerald-300"
                            >
                                {row.original.posting}
                            </IconText>
                        ) : (
                            '-'
                        ),
                }),
            ]),
        [t],
    );
}
