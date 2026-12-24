export type EventTeamRow = {
    id: number;
    name: string;
    is_active: boolean;
    sport: { id: number; name: string } | null;
    session: { id: number; name: string; is_current?: boolean } | null;
};

export type TournamentOption = {
    id: number;
    session_id: number;
    tier_id: number;
    game_level_id: number | null;
    sport_id: number | null;
    name: string;
    venue: string | null;
    date_from: string | null;
    date_to: string | null;
    sports: { id: number; name: string }[];
};

export type EventOption = {
    id: number;
    tournament_id: number;
    sport_id: number;
    name: string;
    event_type: 'individual' | 'team';
    participants_required: number | null;
    gender_class: 'M' | 'F' | 'MIXED' | 'OPEN';
    discipline: string | null;
    weight_category: string | null;
    sport: { id: number; name: string } | null;
    team_achievements?: Array<{
        team_id: number;
        team_name: string | null;
        medal_type: 'GOLD' | 'SILVER' | 'BRONZE' | 'MERIT' | string | null;
        position: number | null;
    }>;
};

export type QuickAddAchievementForm = {
    tournament_id: string;
    event_id: string;
    reuse_mode: 'auto' | 'manual';
    tournament_name: string;
    session_id: string;
    session_name: string;
    session_start_year: string;
    session_end_year: string;
    is_historical_session: string;
    tier_id: string;
    game_level_id: string;
    sport_id: string;
    venue: string;
    date_from: string;
    date_to: string;
    event_name: string;
    event_sport_id: string;
    gender_class: 'M' | 'F' | 'MIXED' | 'OPEN';
    event_type: 'individual' | 'team';
    discipline: string;
    weight_category: string;
    participants_required: string;
    team_id: string;
    medal_type: '' | 'GOLD' | 'SILVER' | 'BRONZE' | 'MERIT';
    position: string;
    medal_position: string;
    remarks: string;
    provisional_reason: string;
    allow_inactive_member: string;
};

export type QuickAddOptions = {
    sessions: { id: number; name: string }[];
    sports: { id: number; name: string }[];
    tiers: { id: number; code: string }[];
    gameLevels: { id: number; label: string; description: string | null }[];
    tournaments: TournamentOption[];
    events: EventOption[];
    eventTeams: EventTeamRow[] | undefined;
};
