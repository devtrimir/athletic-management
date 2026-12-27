type NamedOption = { id: number; name: string };

type RankOrNisOption = NamedOption & { short_name: string | null };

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
    pno: string;
    mobile: string;
    blood_group: string;
    rank_master_id: string;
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

type PersonDetails = {
    full_name: string;
    pno: string | null;
    mobile: string | null;
    blood_group: string | null;
    rank_master_id: number | null;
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
    email: string | null;
    coach_status: string;
    photo_path: string | null;
    bio: string | null;
    address: string | null;
};

export type CoachCreateProps = CoachFormOptions & {
    prefill?: PrefillMember | null;
};

export type CoachEditProps = CoachFormOptions & { coach: EditableCoach };
