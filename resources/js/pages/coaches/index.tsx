import { Head } from '@inertiajs/react';
import type { RowSelectionState } from '@tanstack/react-table';
import { useState } from 'react';
import CoachController from '@/actions/App/Http/Controllers/CoachController';
import { ActiveCoachesTable } from '@/components/coaches/list/active-coaches-table';
import { coachFilterPills } from '@/components/coaches/list/coach-filter-pills';
import { CoachReportDialog } from '@/components/coaches/list/coach-report-dialog';
import type { ReportAction } from '@/components/coaches/list/coach-report-dialog';
import { InactiveCoachesTable } from '@/components/coaches/list/inactive-coaches-table';
import { ListActions } from '@/components/coaches/list/list-actions';
import { StatusTabs } from '@/components/coaches/list/status-tabs';
import {
    ACTIVE_COACHES_TABLE,
    INACTIVE_COACHES_TABLE,
} from '@/components/coaches/list/table-columns';
import type { CoachesIndexProps } from '@/components/coaches/list/types';
import { useCoachFilters } from '@/components/coaches/list/use-coach-filters';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingPagination } from '@/components/listing-pagination';
import { useTranslation } from '@/hooks/use-translation';

export default function CoachesIndex({
    coaches,
    filters,
    sort,
    activeCoachCount,
    inactiveCoachCount,
    playerCoachCount,
    perPage,
    firstTeamNumber,
    ranks,
    ...lists
}: CoachesIndexProps) {
    const { t } = useTranslation();
    const coachFilters = useCoachFilters(filters, sort, perPage);
    const { statusScope, hasFilters } = coachFilters;
    const [reportAction, setReportAction] = useState<ReportAction | null>(null);
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [previousScope, setPreviousScope] = useState(statusScope);
    const selectedIds = Object.keys(rowSelection).filter(
        (id) => rowSelection[id],
    );

    // Selected rows of one tab must not end up in the export of another.
    if (statusScope !== previousScope) {
        setPreviousScope(statusScope);
        setRowSelection({});
    }

    return (
        <>
            <Head title={t('Coaches')} />

            <ListingLayout
                title={t('Coaches')}
                description={t(
                    'Review coach profiles, assignments, and roster exports.',
                )}
                search={{
                    value: coachFilters.search,
                    onChange: coachFilters.setSearch,
                    placeholder: t('Search coaches…'),
                }}
                columnChoice={
                    statusScope === 'active'
                        ? ACTIVE_COACHES_TABLE
                        : INACTIVE_COACHES_TABLE
                }
                actions={
                    <ListActions
                        selectedCount={selectedIds.length}
                        onPrint={() => setReportAction('print')}
                        onExport={() => setReportAction('export')}
                    />
                }
                tabs={
                    <StatusTabs
                        statusScope={statusScope}
                        statusScopeUrl={coachFilters.statusScopeUrl}
                        counts={{
                            active: activeCoachCount,
                            inactive: inactiveCoachCount,
                            player_coaches: playerCoachCount,
                        }}
                    />
                }
                filters={coachFilterPills(coachFilters, lists, t)}
                hasFilters={hasFilters}
                onClearFilters={() => {
                    setRowSelection({});
                    coachFilters.clearAll();
                }}
                resultCount={coaches.total}
                footer={
                    <ListingPagination
                        paginator={coaches}
                        itemLabel={t('coaches')}
                        rowsPerPage={perPage}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                {statusScope === 'active' ? (
                    <ActiveCoachesTable
                        coaches={coaches}
                        sports={lists.sports}
                        ranks={ranks}
                        firstTeamNumber={firstTeamNumber}
                        hasActiveFilters={hasFilters}
                        rowSelection={rowSelection}
                        onRowSelectionChange={setRowSelection}
                    />
                ) : (
                    <InactiveCoachesTable
                        coaches={coaches}
                        ranks={ranks}
                        hasActiveFilters={hasFilters}
                        sorting={coachFilters.sorting}
                        onSortingChange={coachFilters.setSorting}
                        rowSelection={rowSelection}
                        onRowSelectionChange={setRowSelection}
                    />
                )}
            </ListingLayout>

            <CoachReportDialog
                action={reportAction}
                onClose={() => setReportAction(null)}
                selectedIds={selectedIds}
                filters={coachFilters.scopedFilters}
                filteredCount={coaches.total}
            />
        </>
    );
}

CoachesIndex.layout = {
    breadcrumbs: [{ title: 'Coaches', href: CoachController.index.url() }],
};
