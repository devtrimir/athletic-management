import type { PaginatedListing } from '@/components/listing-pagination';

type NamedItem = { id: number; name: string };
type Tier = { id: number; code: string; label: string };

export type ListedTournament = {
    id: number;
    name: string;
    date_from: string | null;
    date_to: string | null;
    created_at: string | null;
    venue: string | null;
    events_count: number;
    participants_count: number;
    teams_count: number;
    medals_count: number;
    team_medals_count: number;
    gold_medals_count: number;
    silver_medals_count: number;
    bronze_medals_count: number;
    merit_medals_count: number;
    session: NamedItem | null;
    tier: Tier | null;
    /** The first sport. Older tournaments have only this one. */
    sport: NamedItem | null;
    sports?: NamedItem[];
};

export type PaginatedTournaments = PaginatedListing & {
    data: ListedTournament[];
};

export type TournamentFilters = {
    q?: string | null;
    /** The server fills in the current session when none is chosen. */
    session_id?: string | null;
    tier_id?: string | null;
    sport_id?: string | null;
};

/** Choices of the filters. */
export type TournamentFilterLists = {
    sessions: NamedItem[];
    sports: NamedItem[];
    tiers: Tier[];
};

/** Data the server sends to the tournament list. */
export type TournamentsIndexProps = TournamentFilterLists & {
    tournaments: PaginatedTournaments;
    filters: TournamentFilters;
    defaultSessionId: number | null;
};

export function tournamentSports({
    sports = [],
    sport,
}: ListedTournament): NamedItem[] {
    const isListed = sports.some(({ id }) => id === sport?.id);

    return sport && !isListed ? [...sports, sport] : sports;
}
