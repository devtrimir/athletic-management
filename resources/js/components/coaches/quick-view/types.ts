import type { HomeDistrictDetails } from '@/components/shared/home-district';

type CertificationItem = {
    id: number;
    name: string;
    certificate_type: string | null;
    issuer: string | null;
    issued_at: string | null;
};

type SportItem = {
    id: number;
    name: string;
    is_primary: boolean;
    level: string | null;
    effective_from: string | null;
    effective_to: string | null;
};

type SpecialAchievementItem = {
    id: number;
    achievement_type: string;
    title: string;
    awarded_on: string | null;
    issuing_authority: string | null;
    place: string | null;
};

type AssignmentItem = {
    id: number;
    role: string;
    team_name: string | null;
    session_name: string | null;
    is_current: boolean;
    assigned_at: string | null;
    removed_at: string | null;
    notes: string | null;
};

/** From the medals of the member record that the coach is linked to. */
export type MemberPlayingAchievement = {
    id: number;
    medal_type: string | null;
    tournament_name: string;
    tier_code: string | null;
    event_name: string;
    event_kind: 'team' | 'individual';
    achieved_on: string | null;
    date_from: string | null;
    venue: string | null;
};

/** Typed in on the coach's profile, for coaches without a member record. */
export type LegacyPlayingAchievement = {
    id: number;
    title: string;
    period: string | null;
    level: string | null;
    competition_details: string | null;
    event_date: string | null;
    venue: string | null;
    medal_type: string | null;
    event_type: 'team' | 'individual' | null;
};

export type PlayingAchievements =
    | {
          playing_achievements_source: 'member';
          playing_achievements: MemberPlayingAchievement[];
      }
    | {
          playing_achievements_source: 'legacy';
          playing_achievements: LegacyPlayingAchievement[];
      };

export type CoachPreview = {
    id: number;
    full_name: string;
    pno: string | null;
    mobile: string | null;
    display_name: string | null;
    email: string | null;
    gender: string | null;
    date_of_birth: string | null;
    coach_status: string | null;
    team_activity_status: 'active' | 'inactive';
    bio: string | null;
    address: string | null;
    father_name: string | null;
    home_district: HomeDistrictDetails | null;
    joining_date: string | null;
    /** The name of the rank. */
    initial_rank: string | null;
    promotion_date: string | null;
    certifications: CertificationItem[];
    sports: SportItem[];
    special_achievements: SpecialAchievementItem[];
    assignment_history: AssignmentItem[];
} & PlayingAchievements;

export type Translate = (key: string) => string;
