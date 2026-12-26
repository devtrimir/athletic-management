import { Head } from '@inertiajs/react';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { AttendanceFilterPills } from '@/components/external-coaching/attendance/list/attendance-filter-pills';
import type { AttendanceFilterLists } from '@/components/external-coaching/attendance/list/attendance-filter-pills';
import { AttendanceTable } from '@/components/external-coaching/attendance/list/attendance-table';
import { ExportDialog } from '@/components/external-coaching/attendance/list/export-dialog';
import { ATTENDANCES_TABLE } from '@/components/external-coaching/attendance/list/table-columns';
import type {
    AttendanceFilters,
    PaginatedAttendances,
} from '@/components/external-coaching/attendance/list/types';
import { useAttendanceFilters } from '@/components/external-coaching/attendance/list/use-attendance-filters';
import { useRememberListAddress } from '@/components/external-coaching/attendance/list-address';
import { ListingPagination } from '@/components/listing-pagination';
import { Badge } from '@/components/ui/badge';
import { useIdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalTrainingAttendanceIndex({
    attendances,
    filters,
    canReviewAttendanceDetails,
    ...lists
}: AttendanceFilterLists & {
    attendances: PaginatedAttendances;
    filters: AttendanceFilters;
    canReviewAttendanceDetails: boolean;
}) {
    const { t } = useTranslation();
    const perPage = attendances.per_page ?? 25;
    const filterState = useAttendanceFilters(filters, perPage);
    const selection = useIdSelection();
    useRememberListAddress();

    return (
        <>
            <Head title={t('External training attendance')} />

            <ListingLayout
                title={t('External training attendance')}
                description={t(
                    'Review submitted external training proof and geo flags.',
                )}
                search={{
                    value: filterState.search,
                    onChange: filterState.setSearch,
                    placeholder: t('Member, PNO, coach, venue, sport...'),
                }}
                columnChoice={ATTENDANCES_TABLE}
                actions={
                    <>
                        {selection.ids.size > 0 && (
                            <Badge variant="secondary" className="rounded-full">
                                {selection.ids.size} {t('selected')}
                            </Badge>
                        )}
                        <ExportDialog
                            filters={filters}
                            selectedIds={[...selection.ids]}
                        />
                    </>
                }
                filters={
                    <AttendanceFilterPills state={filterState} lists={lists} />
                }
                hasFilters={filterState.hasFilters}
                onClearFilters={filterState.clear}
                resultCount={attendances.total}
                footer={
                    <ListingPagination
                        paginator={attendances}
                        itemLabel={t('attendances')}
                        rowsPerPage={perPage}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                <AttendanceTable
                    attendances={attendances}
                    selection={selection}
                    canReview={canReviewAttendanceDetails}
                />
            </ListingLayout>
        </>
    );
}
