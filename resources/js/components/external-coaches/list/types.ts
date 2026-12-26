import type { PaginatedListing } from '@/components/listing-pagination';

type NamedItem = { id: number; name: string };

export type ListedExternalCoach = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    photo_path: string | null;
    sports: NamedItem[];
    training_venues: NamedItem[];
    status: string;
    experience_years: number | null;
    active_coached_players_count: number;
};

export type PaginatedExternalCoaches = PaginatedListing & {
    data: ListedExternalCoach[];
};

export type ExternalCoachFilters = {
    q?: string | null;
    status?: string | null;
    sport_id?: string | null;
    training_venue_id?: string | null;
};

/** Choices of the filters. */
export type ExternalCoachFilterLists = {
    statuses: string[];
    sports: NamedItem[];
    trainingVenues: NamedItem[];
};

/** Data the server sends to the list of external coaches. */
export type ExternalCoachesIndexProps = ExternalCoachFilterLists & {
    externalCoaches: PaginatedExternalCoaches;
    filters: ExternalCoachFilters;
    perPage: number;
};
