export type MemberStats = {
    total: number;
    active: number;
    inactive: number;
    by_level: Record<string, number>;
    by_gender: Record<string, number>;
};

export type CoachStats = { total: number; active: number; inactive: number };

export type TeamStats = {
    total: number;
    active: number;
    inactive: number;
    current_session: number;
};

export type TournamentStats = { total: number; current_session: number };

export type MedalStats = {
    gold: number;
    silver: number;
    bronze: number;
    total: number;
};

/** The server leaves out the numbers that the user may not see. */
export type DashboardStats = {
    members?: MemberStats;
    coaches?: CoachStats;
    teams?: TeamStats;
    tournaments?: TournamentStats;
    medals?: MedalStats;
};

export type DashboardPermissions = {
    viewMembers: boolean;
    viewCoaches: boolean;
    viewTeams: boolean;
    viewTournaments: boolean;
};

export type DashboardSession = { id: number; name: string };

export type SessionOption = DashboardSession & { is_current: boolean };

/** Which session the numbers belong to; several texts depend on it. */
export type SessionKind = 'current' | 'selected' | 'none';
