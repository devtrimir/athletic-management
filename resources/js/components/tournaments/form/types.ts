type NamedItem = { id: number; name: string };

/** Choices of the form, sent by the server. */
export type TournamentFormOptions = {
    sessions: NamedItem[];
    sports: NamedItem[];
    tiers: { id: number; code: string; label: string }[];
    gameLevels: { id: number; label: string; description: string | null }[];
};

export type EditableTournament = {
    id: number;
    name: string;
    venue: string | null;
    date_from: string | null;
    date_to: string | null;
    raw_date_text: string | null;
    session: NamedItem | null;
    tier: { id: number } | null;
    game_level_id: number | null;
    /** The first sport. Older tournaments have only this one. */
    sport: NamedItem | null;
    sports: NamedItem[];
};

export type TournamentFormData = {
    name: string;
    session_id: string;
    tier_id: string;
    game_level_id: string;
    sport_ids: string[];
    date_from: string;
    date_to: string;
    venue: string;
    raw_date_text: string;
};

export type TournamentEditProps = TournamentFormOptions & {
    tournament: EditableTournament;
};
