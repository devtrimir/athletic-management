import { useTable } from '@tanstack/react-table';
import type { OnChangeFn, RowSelectionState } from '@tanstack/react-table';
import { useMemo } from 'react';
import {
    CoachColgroupCol,
    LeadingColgroup,
    STICKY_LEFT,
} from '@/components/coaches/coach-table-cells';
import { coachTableFeatures } from '@/components/coaches/coach-table-features';
import { useTranslation } from '@/hooks/use-translation';
import { CoachTableGrid } from './coach-table-grid';
import { teamCoachRows } from './team-coach-rows';
import type { PaginatedCoaches, SportOption, TeamCoachRow } from './types';
import { useActiveCoachColumns } from './use-active-coach-columns';

const SPORT_COL_WIDTH = 120;

const STICKY_COLUMNS = {
    select: STICKY_LEFT.select,
    sno: STICKY_LEFT.sno,
    sport: STICKY_LEFT.coach,
    team: STICKY_LEFT.coach + SPORT_COL_WIDTH,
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
            minWidth={1140}
            columnWidths={
                <>
                    <LeadingColgroup />
                    <col className="w-[120px]" />
                    <col className="w-[140px]" />
                    <CoachColgroupCol />
                    <col className="w-[100px]" />
                    <col className="w-[90px]" />
                    <col className="w-[90px]" />
                    <col className="w-[120px]" />
                    <col />
                </>
            }
            stickyLeft={STICKY_COLUMNS}
            hasActiveFilters={hasActiveFilters}
            isGroupEnd={isLastOfTeam}
        />
    );
}
