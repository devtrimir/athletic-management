import type { HomeDistrictDetails } from '@/components/shared/home-district';

export type Member = {
    id: number;
    member_code: string;
    pno: string | null;
    full_name: string;
    /** The name in English letters. */
    full_name_normalized: string | null;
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
    home_district: HomeDistrictDetails | null;
    other_home_district?: string | null;
    resolved_home_district?: string | null;
    posting_district: { id: number; name: string } | null;
    current_unit: { id: number; name: string } | null;
    photo_path: string | null;
    blood_group: string | null;
    caste: string | null;
    promotion_date: string | null;
    initial_rank: string | null;
    home_address: string | null;
    sport: { id: number; name: string } | null;
    playable_sports: {
        id: number;
        name: string;
        role?: string | null;
        position?: string | null;
        sport_event?: string | null;
        weight?: string | null;
        notes?: string | null;
    }[];
    other_notes: string | null;
    team_since: string | null;
    deleted_at?: string | null;
};

export type Alias = { id: number; alias: string; source: string };

export type LinkedCoach = {
    id: number;
    full_name: string;
    status: string | null;
};
