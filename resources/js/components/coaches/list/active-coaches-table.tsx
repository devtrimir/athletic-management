import { useTable } from '@tanstack/react-table';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useMemo } from 'react';
import { coachTableFeatures } from '@/components/coaches/coach-table-features';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { CoachTableGrid } from './coach-table-grid';
import { teamCoachRows } from './team-coach-rows';
import type { PaginatedCoaches, SportOption, TeamCoachRow } from './types';
import { useActiveCoachColumns } from './use-active-coach-columns';

function isLastOfTeam(row: TeamCoachRow, nextRow: TeamCoachRow | undefined) {
    return row.groupKey !== nextRow?.groupKey;
}

/** Coaches grouped by the team they are assigned to. */
export function ActiveCoachesTable({
    coaches,
    sports,
    ranks,
    firstTeamNumber,
    hasActiveFilters,
    rowSelection,
    onRowSelectionChange,
}: {
    coaches: PaginatedCoaches;
    sports: SportOption[];
    ranks: RankOption[];
    firstTeamNumber: number;
    hasActiveFilters: boolean;
    rowSelection: RowSelectionState;
    onRowSelectionChange: OnChangeFn<RowSelectionState>;
}) {
    const { t } = useTranslation();
    const columns = useActiveCoachColumns(ranks);
    const rows = useMemo(
        () => teamCoachRows(coaches.data, sports, firstTeamNumber, t),
        [coaches, sports, firstTeamNumber, t],
    );
    const table = useTable({
        features: coachTableFeatures,
        data: rows,
        columns,
        getRowId: (row) => String(row.id),
        enableSorting: false,
        state: { rowSelection },
        onRowSelectionChange,
    });

    return (
        <CoachTableGrid
            table={table}
            hasActiveFilters={hasActiveFilters}
            isGroupEnd={isLastOfTeam}
        />
    );
}
