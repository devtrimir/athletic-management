import type { RankOption } from '@/lib/ranks';

export type StatusHistoryItem = {
    status: string;
    effective_on: string;
    reason: string | null;
};

export type TeamHistoryItem = {
    team_name: string | null;
    session_name: string | null;
    role: string;
    joined_on: string | null;
    left_on: string | null;
};

export type AchievementItem = {
    period: string;
    level: string;
    competition_details: string;
    event: string | null;
    medal_type: string | null;
    event_date: string | null;
    venue: string | null;
};

export type PlayableSportItem = {
    id: number;
    name: string;
    role: string | null;
    position: string | null;
    sport_event: string | null;
    weight: string | null;
    notes: string | null;
};

export type MemberPreview = {
    id: number;
    pno: string | null;
    full_name: string;
    father_name: string | null;
    rank: string | null;
    gender: string;
    dob: string | null;
    joining_date: string | null;
    mobile: string | null;
    email: string | null;
    player_category: string;
    player_level: string;
    current_status: string;
    blood_group: string | null;
    caste: string | null;
    promotion_date: string | null;
    initial_rank: string | null;
    home_address: string | null;
    other_notes: string | null;
    team_since: string | null;
    home_district: { name: string } | null;
    posting_district: { name: string } | null;
    current_unit: { name: string } | null;
    sport: { name: string } | null;
    playable_sports: PlayableSportItem[];
    status_history: StatusHistoryItem[];
    team_history: TeamHistoryItem[];
    achievements: AchievementItem[];
    ranks?: RankOption[];
};
