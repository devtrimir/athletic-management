export type Team = {
    id: number;
    name: string;
    in_charge: string | null;
    current_incharge_name: string | null;
    current_incharge_pno: string | null;
    current_incharge_designation: string | null;
    current_incharge_mobile: string | null;
    current_incharge_since: string | null;
    has_current_incharge: boolean;
    location_type: 'unit' | 'district';
    location_label: string | null;
    is_active: boolean;
    sport: { id: number; name: string } | null;
    session: { id: number; name: string } | null;
    district: { id: number; name: string } | null;
    unit: { id: number; name: string } | null;
    current_incharge_assignment: {
        id: number;
        incharge_id: number | null;
        full_name: string;
        pno: string | null;
        rank: string | null;
        designation: string | null;
        mobile: string | null;
        email: string | null;
        assigned_at: string | null;
        assignment_reason: string | null;
        remarks: string | null;
    } | null;
};

export type TeamMemberRow = {
    id: number;
    role: string | null;
    joined_on: string | null;
    left_on: string | null;
    member: {
        id: number;
        full_name: string;
        full_name_normalized: string | null;
        member_code: string;
        pno: string | null;
        player_category: string | null;
        rank: string | null;
        mobile: string | null;
        is_deleted?: boolean;
        deleted_at?: string | null;
        playable_profile: {
            sport_event: string | null;
            role: string | null;
            position: string | null;
            weight: string | null;
        } | null;
        current_unit: {
            id: number;
            name: string;
        } | null;
        posting_district: {
            id: number;
            name: string;
        } | null;
    } | null;
    session: { id: number; name: string } | null;
    is_player_coach?: boolean;
};

export type CoachAssignmentRow = {
    id: number;
    role: string | null;
    assigned_at: string | null;
    removed_at: string | null;
    notes: string | null;
    is_player_coach?: boolean;
    coach: {
        id: number;
        full_name: string;
        display_name: string | null;
        pno: string | null;
        sport_profile: {
            sport_event: string | null;
            level: string | null;
        } | null;
    } | null;
    session: { id: number; name: string } | null;
};

export type Counts = { players_count: number; coaches_count: number };

/** The part of a team that the roster dialogs need. */
export type RosterTeam = Pick<Team, 'id' | 'sport'>;

export type Session = {
    id: number;
    name: string;
    is_current: boolean;
    start_year?: number;
};

export type TeamMemberMovementRow = {
    id: number;
    action: string;
    role: string | null;
    effective_on: string | null;
    reason: string | null;
    source: string;
    batch_uuid: string | null;
    created_at: string | null;
    member: {
        id: number;
        full_name: string;
        member_code: string;
        pno: string | null;
        is_deleted?: boolean;
    } | null;
    created_by: { id: number; name: string } | null;
};

export type InchargeHistoryRow = {
    id: number;
    incharge_id: number | null;
    full_name: string;
    pno: string | null;
    rank: string | null;
    designation: string | null;
    mobile: string | null;
    email: string | null;
    assigned_at: string | null;
    removed_at: string | null;
    assignment_reason: string | null;
    removal_reason: string | null;
    remarks: string | null;
    is_current: boolean;
    assigned_by: { id: number; name: string } | null;
    removed_by: { id: number; name: string } | null;
};

export type InchargeOption = {
    id: number;
    full_name: string;
    pno: string;
    rank: string | null;
    designation: string | null;
    mobile: string | null;
    email: string | null;
};

export type TeamSessionStatus = {
    status: 'active' | 'carried_forward' | 'inactive';
    label: string;
};

export type SportOption = {
    id: number;
    name: string;
    name_en?: string | null;
};

export type RosterMember = NonNullable<TeamMemberRow['member']>;
