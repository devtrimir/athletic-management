export type MemberStats = StatusCounts & {
    by_level: Record<string, number>;
    by_gender: Record<string, number>;
};

export type StatusCounts = { total: number; active: number; inactive: number };

export type TournamentStats = { total: number };

export type MedalStats = {
    gold: number;
    silver: number;
    bronze: number;
    merit: number;
    total: number;
};

/** The server leaves out the numbers that the user may not see. */
export type DashboardStats = {
    members?: MemberStats;
    coaches?: StatusCounts;
    teams?: StatusCounts;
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
