type NamedOption = { id: number; name: string };

type RankOrNisOption = NamedOption & {
    code: string;
    short_name: string | null;
};

type TierOption = {
    id: number;
    label_hi: string;
    label_en: string;
    label?: string;
};

/** Master lists offered by the coach form. */
export type CoachFormOptions = {
    districts: NamedOption[];
    units: NamedOption[];
    ranks: RankOrNisOption[];
    tiers: TierOption[];
    nisMasters: RankOrNisOption[];
    coachStatuses: string[];
    genders: string[];
};

export type CoachFormData = {
    /** Sent only for a new coach; the link cannot be changed later. */
    member_id?: number | null;
    full_name: string;
    full_name_en: string;
    father_name: string;
    pno: string;
    mobile: string;
    blood_group: string;
    home_district_id: string;
    other_home_district: string;
    rank_master_id: string;
    initial_rank: string;
    joining_date: string;
    promotion_date: string;
    tier_master_id: string;
    nis_master_id: string;
    district_id: string;
    unit_id: string;
    email: string;
    gender: string;
    date_of_birth: string;
    coach_status: string;
    bio: string;
    address: string;
};

export type PersonDetails = {
    full_name: string;
    full_name_en: string | null;
    father_name: string | null;
    pno: string | null;
    mobile: string | null;
    email: string | null;
    address: string | null;
    blood_group: string | null;
    home_district_id: number | null;
    other_home_district: string | null;
    rank_master_id: number | null;
    initial_rank: string | null;
    joining_date: string | null;
    promotion_date: string | null;
    district_id: number | null;
    unit_id: number | null;
    gender: string | null;
    date_of_birth: string | null;
};

/** Member whose details start the form when a player is registered as a coach. */
export type PrefillMember = PersonDetails & { member_id: number };

/** Coach as sent to the edit page. */
export type EditableCoach = PersonDetails & {
    id: number;
    member_id: number | null;
    nis_master_id: number | null;
    tier_master_id: number | null;
    coach_status: string;
    photo_path: string | null;
    bio: string | null;
};

export type CoachCreateProps = CoachFormOptions & {
    prefill?: PrefillMember | null;
};

export type CoachEditProps = CoachFormOptions & { coach: EditableCoach };
