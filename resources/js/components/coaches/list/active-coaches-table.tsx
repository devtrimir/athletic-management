import { useTable } from '@tanstack/react-table';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useMemo } from 'react';
import {
    AFTER_SERIAL,
    PINNED_SELECT,
    PINNED_SERIAL,
} from '@/components/coaches/coach-table-cells';
import { coachTableFeatures } from '@/components/coaches/coach-table-features';
import { useTranslation } from '@/hooks/use-translation';
import { CoachTableGrid } from './coach-table-grid';
import { teamCoachRows } from './team-coach-rows';
import type { PaginatedCoaches, SportOption, TeamCoachRow } from './types';
import { useActiveCoachColumns } from './use-active-coach-columns';

const SPORT_COL_WIDTH = 120;

const PINNED_COLUMNS = {
    select: PINNED_SELECT,
    sno: PINNED_SERIAL,
    sport: { left: AFTER_SERIAL, width: SPORT_COL_WIDTH },
    team: { left: AFTER_SERIAL + SPORT_COL_WIDTH },
};

function isLastOfTeam(row: TeamCoachRow, nextRow: TeamCoachRow | undefined) {
    return row.groupKey !== nextRow?.groupKey;
}

/** Coaches grouped by the team they are assigned to. */
export function ActiveCoachesTable({
    coaches,
    sports,
    firstTeamNumber,
    hasActiveFilters,
    rowSelection,
    onRowSelectionChange,
}: {
    coaches: PaginatedCoaches;
    sports: SportOption[];
    firstTeamNumber: number;
    hasActiveFilters: boolean;
    rowSelection: RowSelectionState;
    onRowSelectionChange: OnChangeFn<RowSelectionState>;
}) {
    const { t } = useTranslation();
    const columns = useActiveCoachColumns();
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
            pinnedColumns={PINNED_COLUMNS}
            hasActiveFilters={hasActiveFilters}
            isGroupEnd={isLastOfTeam}
        />
    );
}
