import { Head } from '@inertiajs/react';
import { Printer } from 'lucide-react';

import { DateRangePill } from '@/components/data-table/filter-pill/date-range-pill';
import { dateRangePresets } from '@/components/data-table/filter-pill/date-range-presets';
import { FilterPill } from '@/components/data-table/filter-pill/filter-pill';
import {
    OptionList,
    SearchableOptionList,
} from '@/components/data-table/filter-pill/option-lists';
import { TextFilterPill } from '@/components/data-table/filter-pill/text-filter-pill';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { PERFORMANCE_UPDATES_TABLE } from '@/components/external-coaching/performance/list/table-columns';
import { UpdatesTable } from '@/components/external-coaching/performance/list/updates-table';
import type { PaginatedUpdates } from '@/components/external-coaching/performance/list/updates-table';
import { ListingPagination } from '@/components/listing-pagination';
import { Button } from '@/components/ui/button';
import {
    openPrintView,
    useDebouncedSearch,
    useListingFilters,
} from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';

type Filters = {
    member_query: string | null;
    coach_query: string | null;
    sport_id: string | null;
    review_status: string | null;
    date_from: string | null;
    date_to: string | null;
};

type Props = {
    updates: PaginatedUpdates;
    filters: Filters;
    reviewStatuses: string[];
    sports: { id: number; name: string }[];
};

const PATH = '/external-coach-performance-updates';

export default function ExternalCoachPerformanceUpdatesIndex({
    updates,
    filters,
    reviewStatuses,
    sports,
}: Props) {
    const { t } = useTranslation();
    const { apply, clear } = useListingFilters(PATH);
    const [search, setSearch] = useDebouncedSearch(
        filters.member_query,
        (member_query) => apply(filters, { member_query }),
    );
    const hasFilters = Object.values(filters).some(Boolean);
    const sportName = sports.find(
        (sport) => String(sport.id) === filters.sport_id,
    )?.name;

    return (
        <>
            <Head title={t('External coach performance updates')} />
            <ListingLayout
                title={t('External coach performance updates')}
                description={t(
                    'Review progress updates submitted by external coaches.',
                )}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: t('Search member name or PNO'),
                }}
                columnChoice={PERFORMANCE_UPDATES_TABLE}
                actions={
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openPrintView(PATH, filters)}
                    >
                        <Printer className="mr-1.5 h-4 w-4" />
                        {t('Print')}
                    </Button>
                }
                filters={
                    <>
                        <TextFilterPill
                            label={t('Coach')}
                            value={filters.coach_query ?? ''}
                            placeholder={t('Coach name or phone')}
                            onApply={(coach_query) =>
                                apply(filters, { coach_query })
                            }
                        />
                        <FilterPill
                            label={t('Sport')}
                            activeLabel={sportName}
                            onClear={() => apply(filters, { sport_id: null })}
                        >
                            <SearchableOptionList
                                options={sports.map((sport) => ({
                                    value: String(sport.id),
                                    label: sport.name,
                                }))}
                                value={filters.sport_id ?? undefined}
                                onSelect={(sport_id) =>
                                    apply(filters, {
                                        sport_id: sport_id ?? null,
                                    })
                                }
                                searchPlaceholder={t('Search by sport')}
                            />
                        </FilterPill>
                        <FilterPill
                            label={t('Review status')}
                            activeLabel={
                                filters.review_status
                                    ? t(filters.review_status)
                                    : undefined
                            }
                            onClear={() =>
                                apply(filters, { review_status: null })
                            }
                        >
                            <OptionList
                                options={reviewStatuses.map((value) => ({
                                    value,
                                    label: t(value),
                                }))}
                                value={filters.review_status ?? undefined}
                                onSelect={(review_status) =>
                                    apply(filters, {
                                        review_status: review_status ?? null,
                                    })
                                }
                            />
                        </FilterPill>
                        <DateRangePill
                            label={t('Date')}
                            from={filters.date_from ?? ''}
                            to={filters.date_to ?? ''}
                            presets={dateRangePresets(t)}
                            onChange={(date_from, date_to) =>
                                apply(filters, { date_from, date_to })
                            }
                        />
                    </>
                }
                hasFilters={hasFilters}
                onClearFilters={clear}
                resultCount={updates.total}
                footer={
                    <ListingPagination
                        paginator={updates}
                        itemLabel={t('performance updates')}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                <UpdatesTable updates={updates} />
            </ListingLayout>
        </>
    );
}
