import type { MedalType } from '@/lib/medals';

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type SportOption = { id: number; name: string };

export type Member = {
    id: number;
    member_code: string;
    pno: string | null;
    photo_path?: string | null;
    full_name: string;
    /** The English name. */
    full_name_normalized: string | null;
    father_name: string | null;
    mobile: string | null;
    email: string | null;
    dob: string | null;
    joining_date: string | null;
    home_address: string | null;
    caste: string | null;
    rank: string | null;
    initial_rank: string | null;
    promotion_date: string | null;
    appointment: string | null;
    team_since: string | null;
    other_notes: string | null;
    gender?: string | null;
    blood_group?: string | null;
    player_category: string;
    player_level: string;
    current_status: string;
    deleted_at?: string | null;
    home_district: { id: number | null; name: string } | null;
    current_unit: { id: number; name: string } | null;
    posting_district: { id: number; name: string } | null;
    playable_sports: Array<
        SportOption & {
            pivot?: {
                role?: string | null;
                position?: string | null;
                sport_event?: string | null;
                weight?: string | null;
                notes?: string | null;
            };
            role?: string | null;
            position?: string | null;
            sport_event?: string | null;
            weight?: string | null;
            notes?: string | null;
        }
    >;
    /** The team the athlete plays in now, with its coaches. */
    team: { name: string; role: string | null } | null;
    coaches: string[];
    /** Only those the athlete trains with today. */
    external_coaches: string[];
    /** Only the medals the athlete has. */
    medals: Partial<Record<MedalType, number>>;
};

export type MasterOption = {
    code: string;
    name: string;
    name_en: string | null;
    short_name: string | null;
};

export type PaginatedMembers = {
    data: Member[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
    from: number | null;
    to: number | null;
};

export type MemberStatusScope = 'active' | 'inactive' | 'archived';

export type MemberFilters = {
    q?: string;
    status_scope?: MemberStatusScope;
    current_status?: string;
    player_category?: string;
    player_level?: string;
    rank?: string;
    current_unit_id?: string;
    home_district_id?: string;
    posting_district_id?: string;
    gender?: string;
    blood_group?: string;
    sport_id?: string;
    sport_ids?: string[];
    joining_year_from?: string;
    joining_year_to?: string;
};

export type LevelOption = { code: string; label_en: string; label_hi: string };

/** Lists the filters choose from. */
export type MemberFilterLists = {
    levels: LevelOption[];
    units: { id: number; name: string }[];
    districts: { id: number; name: string }[];
    sports: SportOption[];
    ranks: MasterOption[];
};

/** Data the server sends to the members list page. */
export type MembersIndexProps = MemberFilterLists & {
    members: PaginatedMembers;
    filters: MemberFilters;
    totalCount: number;
    statusCounts: { active: number; inactive: number; archived?: number };
    perPage: number;
};
