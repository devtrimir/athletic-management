import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { index as assignmentsIndex } from '@/actions/App/Http/Controllers/ExternalCoachingAssignmentController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { AssignmentFilterPills } from '@/components/external-coaching/assignment/list/assignment-filter-pills';
import { AssignmentQuickView } from '@/components/external-coaching/assignment/list/assignment-quick-view';
import { AssignmentsTable } from '@/components/external-coaching/assignment/list/assignments-table';
import { ListActions } from '@/components/external-coaching/assignment/list/list-actions';
import { ASSIGNMENTS_TABLE } from '@/components/external-coaching/assignment/list/table-columns';
import type {
    AssignmentsIndexProps,
    ListedAssignment,
} from '@/components/external-coaching/assignment/list/types';
import { useAssignmentFilters } from '@/components/external-coaching/assignment/list/use-assignment-filters';
import { ListingPagination } from '@/components/listing-pagination';
import { useAuthorization } from '@/hooks/use-authorization';
import { openPrintView } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachingAssignmentsIndex({
    assignments,
    filters,
    ...lists
}: AssignmentsIndexProps) {
    const { t } = useTranslation();
    const { can } = useAuthorization();
    const canEdit = can('external-coaching-assignments.update');
    const filterState = useAssignmentFilters(filters);
    const [viewing, setViewing] = useState<ListedAssignment | null>(null);

    return (
        <>
            <Head title={t('External coaching assignments')} />

            <ListingLayout
                title={t('External coaching assignments')}
                description={t(
                    'Manage member assignments to external coaches and venues.',
                )}
                search={{
                    value: filterState.search,
                    onChange: filterState.setSearch,
                    placeholder: t('Search member by name or PNO'),
                }}
                columnChoice={ASSIGNMENTS_TABLE}
                actions={
                    <ListActions
                        onPrint={() =>
                            openPrintView(assignmentsIndex.url(), filters)
                        }
                    />
                }
                filters={
                    <AssignmentFilterPills state={filterState} lists={lists} />
                }
                hasFilters={filterState.hasFilters}
                onClearFilters={filterState.clear}
                resultCount={assignments.total}
                footer={
                    <ListingPagination
                        paginator={assignments}
                        itemLabel={t('assignments')}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                <AssignmentsTable
                    assignments={assignments}
                    canEdit={canEdit}
                    onView={setViewing}
                />
            </ListingLayout>

            <AssignmentQuickView
                assignment={viewing}
                canEdit={canEdit}
                onClose={() => setViewing(null)}
            />
        </>
    );
}
