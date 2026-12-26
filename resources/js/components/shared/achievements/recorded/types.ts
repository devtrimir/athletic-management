/** Typed in on the profile of a coach or an in-charge, without a tournament. */
export type RecordedAchievement = {
    id: number;
    title: string;
    period: string | null;
    level: string | null;
    competition_details: string | null;
    event_date: string | null;
    venue: string | null;
    sport_id: number | null;
    sport: { id: number; name: string } | null;
    event: string | null;
    medal_type: string | null;
    event_type: 'team' | 'individual' | null;
    position: number | null;
    achieved_on: string | null;
    remarks: string | null;
    /** Only recorded for in-charges. Older ones have the sport as text only. */
    sport_discipline?: string | null;
    discipline?: string | null;
    weight_category?: string | null;
};

export type AchievementSport = {
    id: number;
    name: string;
    category?: string | null;
};
