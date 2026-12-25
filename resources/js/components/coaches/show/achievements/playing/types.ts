/** Typed in on the coach's profile. */
export type RecordedAchievement = {
    id: number;
    title: string;
    period: string | null;
    level: string | null;
    competition_details: string | null;
    event_date: string | null;
    venue: string | null;
    sport_id: number;
    sport: { id: number; name: string } | null;
    event: string | null;
    medal_type: string | null;
    event_type: 'team' | 'individual' | null;
    position: number | null;
    achieved_on: string | null;
    remarks: string | null;
};

/** From the medals of the member record that the coach is linked to. */
export type TournamentAchievement = {
    id: number;
    medal_type: string | null;
    position: number | null;
    remarks: string | null;
    session: { id: number; name: string } | null;
    tournament: {
        id: number;
        name: string;
        tier_code: string | null;
        date_from: string | null;
        date_to: string | null;
        venue: string | null;
    };
    event: { id: number; name: string };
    event_kind: 'team' | 'individual';
    achieved_on: string | null;
};

export type PlayingAchievementSport = {
    id: number;
    name: string;
    category: string | null;
};

type PlayingAchievementSummary = {
    total: number;
    medals: number;
    tournament_medals: number;
    pre_recruitment_medals: number;
};

export type RecordedAchievementsData = {
    source: 'legacy';
    records: RecordedAchievement[];
    sports: PlayingAchievementSport[];
    summary: PlayingAchievementSummary;
};

export type LinkedAthleteAchievementsData = {
    source: 'member';
    records: TournamentAchievement[];
    pre_recruitment_records: RecordedAchievement[];
    sports: PlayingAchievementSport[];
    summary: PlayingAchievementSummary;
};

export type PlayingAchievementsData =
    | RecordedAchievementsData
    | LinkedAthleteAchievementsData;
