import type { PaginatedListing } from '@/components/listing-pagination';
import type { TrainingVenue } from '../types';

type NamedItem = { id: number; name: string };

export type PaginatedVenues = PaginatedListing & { data: TrainingVenue[] };

export type VenueFilters = {
    q?: string | null;
    status?: string | null;
    city?: string | null;
    state?: string | null;
    coach_id?: string | null;
    sport_id?: string | null;
};

/** Choices of the filters. */
export type VenueFilterLists = {
    statuses: string[];
    cities: string[];
    states: string[];
    coaches: NamedItem[];
    sports: NamedItem[];
};

/** Data the server sends to the list of training venues. */
export type VenuesIndexProps = VenueFilterLists & {
    trainingVenues: PaginatedVenues;
    filters: VenueFilters;
    perPage: number;
};
