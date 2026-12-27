import { Head } from '@inertiajs/react';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingPagination } from '@/components/listing-pagination';
import { CalendarFilterPills } from '@/components/sports-calendars/list/calendar-filter-pills';
import { CalendarsTable } from '@/components/sports-calendars/list/calendars-table';
import { ListActions } from '@/components/sports-calendars/list/list-actions';
import { CALENDARS_TABLE } from '@/components/sports-calendars/list/table-columns';
import type { CalendarsIndexProps } from '@/components/sports-calendars/list/types';
import { useCalendarFilters } from '@/components/sports-calendars/list/use-calendar-filters';
import { useTranslation } from '@/hooks/use-translation';

export default function SportsCalendarsIndex({
    calendars,
    filters,
    yearOptions,
}: CalendarsIndexProps) {
    const { t } = useTranslation();
    const filterState = useCalendarFilters(filters);

    return (
        <>
            <Head title={t('Sports calendars')} />
            <ListingLayout
                title={t('Sports calendars')}
                description={t(
                    'Track yearly competition schedules and report availability.',
                )}
                search={{
                    value: filterState.search,
                    onChange: filterState.setSearch,
                    placeholder: t('Search by competition, month, or venue'),
                }}
                columnChoice={CALENDARS_TABLE}
                actions={<ListActions calendars={calendars.data} />}
                filters={
                    <CalendarFilterPills
                        state={filterState}
                        years={yearOptions}
                    />
                }
                hasFilters={filterState.hasFilters}
                onClearFilters={filterState.clear}
                resultCount={calendars.total}
                footer={
                    <ListingPagination
                        paginator={calendars}
                        itemLabel={t('calendar entries')}
                    />
                }
            >
                <CalendarsTable calendars={calendars} />
            </ListingLayout>
        </>
    );
}
