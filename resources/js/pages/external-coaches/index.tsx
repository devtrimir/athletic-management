import { Head } from '@inertiajs/react';
import { index as externalCoachesIndex } from '@/actions/App/Http/Controllers/ExternalCoachController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { coachFilterPills } from '@/components/external-coaches/list/coach-filter-pills';
import { CoachesTable } from '@/components/external-coaches/list/coaches-table';
import { ListActions } from '@/components/external-coaches/list/list-actions';
import { EXTERNAL_COACHES_TABLE } from '@/components/external-coaches/list/table-columns';
import type { ExternalCoachesIndexProps } from '@/components/external-coaches/list/types';
import { useCoachSelection } from '@/components/external-coaches/list/use-coach-selection';
import { useCoachesExport } from '@/components/external-coaches/list/use-coaches-export';
import { useExternalCoachFilters } from '@/components/external-coaches/list/use-external-coach-filters';
import { ListingPagination } from '@/components/listing-pagination';
import { openPrintView } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachesIndex({
    externalCoaches,
    filters,
    perPage,
    ...lists
}: ExternalCoachesIndexProps) {
    const { t } = useTranslation();
    const filterState = useExternalCoachFilters(filters, perPage);
    const selection = useCoachSelection({ externalCoaches, filters, perPage });
    const csv = useCoachesExport(externalCoaches.data, selection.ids);

    return (
        <>
            <Head title={t('External coaches')} />

            <ListingLayout
                title={t('External coaches')}
                description={t('Manage external coaches and portal access.')}
                search={{
                    value: filterState.search,
                    onChange: filterState.setSearch,
                    placeholder: t('Search name, email, or phone'),
                }}
                columnChoice={EXTERNAL_COACHES_TABLE}
                actions={
                    <ListActions
                        selectedCount={selection.ids.size}
                        onPrint={() =>
                            openPrintView(externalCoachesIndex.url(), filters, [
                                ...selection.ids,
                            ])
                        }
                        isExporting={csv.isLoading}
                        onExport={csv.exportCsv}
                    />
                }
                filters={coachFilterPills(filterState, lists, t)}
                hasFilters={filterState.hasFilters}
                onClearFilters={filterState.clear}
                resultCount={externalCoaches.total}
                footer={
                    <ListingPagination
                        paginator={externalCoaches}
                        itemLabel={t('external coaches')}
                        rowsPerPage={perPage}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                <CoachesTable
                    coaches={externalCoaches}
                    hasFilters={filterState.hasFilters}
                    selection={selection}
                />
            </ListingLayout>
        </>
    );
}
