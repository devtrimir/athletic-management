import type {
    AchievementSport,
    RecordedAchievement,
} from '@/components/shared/achievements/recorded/types';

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

type PlayingAchievementSummary = {
    total: number;
    medals: number;
    tournament_medals: number;
    pre_recruitment_medals: number;
};

export type RecordedAchievementsData = {
    source: 'legacy';
    records: RecordedAchievement[];
    sports: AchievementSport[];
    summary: PlayingAchievementSummary;
};

export type LinkedAthleteAchievementsData = {
    source: 'member';
    /** The coach's own athlete record. An archived one still holds the medals won. */
    linked_member: { is_archived: boolean };
    records: TournamentAchievement[];
    pre_recruitment_records: RecordedAchievement[];
    sports: AchievementSport[];
    summary: PlayingAchievementSummary;
};

export type PlayingAchievementsData =
    | RecordedAchievementsData
    | LinkedAthleteAchievementsData;
