import type { PaginatedListing } from '@/components/listing-pagination';
import type { SportsCalendar } from '../types';

export type PaginatedCalendars = PaginatedListing & { data: SportsCalendar[] };

export type CalendarFilters = {
    q?: string | null;
    year?: string | null;
    report_arrived?: string | null;
};

/** Data the server sends to the list of sports calendars. */
export type CalendarsIndexProps = {
    calendars: PaginatedCalendars;
    filters: CalendarFilters;
    yearOptions: (string | number)[];
};
