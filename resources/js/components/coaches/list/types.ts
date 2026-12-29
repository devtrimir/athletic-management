import type { RankOption } from '@/lib/ranks';

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

/** Shown in the columns that are hidden at first. */
export type CoachDetails = {
    full_name_en: string | null;
    father_name: string | null;
    date_of_birth: string | null;
    resolved_home_district: string | null;
    address: string | null;
    joining_date: string | null;
    initial_rank: string | null;
    promotion_date: string | null;
    coach_status: string | null;
};

export type Coach = CoachDetails & {
    id: number;
    full_name: string;
    pno: string | null;
    blood_group?: string | null;
    gender?: string | null;
    mobile: string | null;
    email: string | null;
    photo_path?: string | null;
    member_id?: number | null;
    member?: {
        id: number;
        full_name: string;
        pno: string | null;
    } | null;
    rank_master?: {
        id: number;
        code: string | null;
        name: string | null;
        short_name: string | null;
    } | null;
    nis_master?: {
        id: number;
        kind: string | null;
        code: string | null;
        name: string | null;
        short_name: string | null;
    } | null;
    district?: { id: number; name: string } | null;
    unit?: { id: number; name: string } | null;
    sports?: {
        id: number;
        name: string;
        is_primary?: boolean;
        level_master_id?: number | null;
        level?: string | null;
        sport_event?: string | null;
        effective_from?: string | null;
        effective_to?: string | null;
        notes?: string | null;
        pivot?: {
            is_primary?: boolean;
            level_master_id?: number | null;
            level?: string | null;
            sport_event?: string | null;
            effective_from?: string | null;
            effective_to?: string | null;
            notes?: string | null;
        };
    }[];
    current_assignments?: {
        id: number;
        role: string | null;
        assigned_at: string | null;
        session?: {
            id: number;
            name: string;
        } | null;
        team?: {
            id: number;
            name: string;
            sport_id: number | null;
            location_label?: string | null;
            sport?: {
                id: number;
                name: string;
            } | null;
            session?: {
                id: number;
                name: string;
            } | null;
        } | null;
    }[];
};

export type TeamCoach = {
    id: number;
    rank: string | null;
    pno: string | null;
    full_name: string;
    mobile: string | null;
    email: string | null;
    gender?: string | null;
    blood_group?: string | null;
    posting: string;
    details: CoachDetails;
    /** Translated. */
    role: string;
    /** Head coaches first; from the untranslated role. */
    roleOrder: number;
    team: string;
    nis_master_name: string | null;
    photo_path?: string | null;
    member_id?: number | null;
    member?: {
        id: number;
        full_name: string;
        pno: string | null;
    } | null;
};

export type SportTeamGroupRow = {
    sport: string;
    team: string;
    coaches: TeamCoach[];
};

export type TeamCoachRow = TeamCoach & {
    groupKey: string;
    serialNumber: number;
    sport: string;
};

export type PaginatedCoaches = {
    data: Coach[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

export type SportOption = {
    id: number;
    name: string;
};

export type CoachStatusScope = 'active' | 'inactive' | 'player_coaches';

export type CoachFilters = {
    status_scope?: CoachStatusScope;
    q?: string;
    blood_group?: string;
    coach_status?: string;
    email?: string;
    gender?: string;
    has_certification?: string;
    certification_name?: string;
    certification_type?: string;
    sport_id?: string;
    has_active_assignment?: string;
    assignment_role?: string;
};

/** Lists the filters choose from. */
export type CoachFilterLists = {
    sports: SportOption[];
    certificateTypes: string[];
    genders: string[];
};

/** Data the server sends to the coaches list page. */
export type CoachesIndexProps = CoachFilterLists & {
    coaches: PaginatedCoaches;
    filters: CoachFilters;
    sort?: string | null;
    activeCoachCount: number;
    inactiveCoachCount: number;
    playerCoachCount: number;
    ranks: RankOption[];
    perPage: number;
    /** S. No. of the first team on this page of the active tab. */
    firstTeamNumber: number;
};
