import { Head } from '@inertiajs/react';
import { index as venuesIndex } from '@/actions/App/Http/Controllers/TrainingVenueController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingPagination } from '@/components/listing-pagination';
import { ListActions } from '@/components/training-venues/list/list-actions';
import { VENUES_TABLE } from '@/components/training-venues/list/table-columns';
import type { VenuesIndexProps } from '@/components/training-venues/list/types';
import { useVenueFilters } from '@/components/training-venues/list/use-venue-filters';
import { VenueFilterPills } from '@/components/training-venues/list/venue-filter-pills';
import { VenuesTable } from '@/components/training-venues/list/venues-table';
import { openPrintView } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';

export default function TrainingVenuesIndex({
    trainingVenues,
    filters,
    perPage,
    ...lists
}: VenuesIndexProps) {
    const { t } = useTranslation();
    const filterState = useVenueFilters(filters, perPage);

    return (
        <>
            <Head title={t('Training venues')} />

            <ListingLayout
                title={t('Training venues')}
                description={t(
                    'Manage external training locations and attendance radius settings.',
                )}
                search={{
                    value: filterState.search,
                    onChange: filterState.setSearch,
                    placeholder: t('Search venue, code, or city'),
                }}
                columnChoice={VENUES_TABLE}
                actions={
                    <ListActions
                        onPrint={() =>
                            openPrintView(venuesIndex.url(), filters)
                        }
                    />
                }
                filters={<VenueFilterPills state={filterState} lists={lists} />}
                hasFilters={filterState.hasFilters}
                onClearFilters={filterState.clear}
                resultCount={trainingVenues.total}
                footer={
                    <ListingPagination
                        paginator={trainingVenues}
                        itemLabel={t('venues')}
                        rowsPerPage={perPage}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                <VenuesTable venues={trainingVenues} />
            </ListingLayout>
        </>
    );
}
