import type { Team } from '@/components/teams/show/types';

/** An empty value means the filter is off. */
export type AvailabilityFilters = {
    sport: string;
    category: string;
    level: string;
    search: string;
};

export type RosterTeam = Pick<Team, 'id' | 'sport'>;

/** Starts on the team's own sport. */
export function initialFilters(team: RosterTeam): AvailabilityFilters {
    return {
        sport: team.sport ? String(team.sport.id) : '',
        category: '',
        level: '',
        search: '',
    };
}

/** Drops empty values, so the server only receives the filters in use. */
function withoutEmpty(query: Record<string, string>): Record<string, string> {
    return Object.fromEntries(
        Object.entries(query).filter(([, value]) => value !== ''),
    );
}

/** Filters for the list of athletes who are in no team. */
export function availableQuery(
    filters: AvailabilityFilters,
    sessionId: string,
): Record<string, string> {
    return withoutEmpty({
        sport_id: filters.sport,
        session_id: sessionId,
        player_category: filters.category,
        player_level: filters.level,
        q: filters.search.trim(),
    });
}

/** Filters for the wider search, which also finds athletes of other teams. */
export function manualSearchQuery(
    filters: AvailabilityFilters,
    sessionId: string,
    teamId: number,
): Record<string, string> {
    return withoutEmpty({
        available_for_team_id: String(teamId),
        sport_id: filters.sport,
        available_for_session_id: sessionId,
        player_category: filters.category,
        player_level: filters.level,
    });
}
