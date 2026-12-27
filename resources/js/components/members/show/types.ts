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
    player_category: string;
    player_level: string;
    current_status: string;
    home_district: {
        id: number | null;
        name: string;
        is_other?: boolean;
    } | null;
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

/** Attendance and performance are missing for users who may not see them. */
export type ExternalCoachingData = {
    assignments: Array<{
        id: number;
        start_date: string | null;
        end_date: string | null;
        status: string;
        attendance_mode: string;
        external_coach: { id: number; name: string } | null;
        training_venue: { id: number; name: string } | null;
        sport: { id: number; name: string } | null;
    }>;
    attendances?: Array<{
        id: number;
        attendance_date: string | null;
        attendance_status: string;
        final_attendance_status: string;
        geo_status: string;
        review_status: string;
        distance_from_venue_meters: string | null;
        flag_reason: string | null;
        external_coach: { name: string } | null;
        training_venue: { name: string } | null;
        sport: { name: string } | null;
    }>;
    performanceUpdates?: Array<{
        id: number;
        update_date: string | null;
        performance_level: string | null;
        performance_score: number | null;
        training_summary: string;
        review_status: string;
        external_coach: { name: string } | null;
        sport: { name: string } | null;
    }>;
};

export type LinkedCoach = {
    id: number;
    full_name: string;
    status: string | null;
};
