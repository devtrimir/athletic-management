import type { ConnectedTeamInfo } from '@/components/members/remove-member-sport-dialog';
import type { RankOption } from '@/lib/ranks';

type NamedOption = { id: number; name: string };

export type SportOption = NamedOption & { name_en?: string | null };

/** Master lists offered by the member form. */
export type MemberFormOptions = {
    districts: NamedOption[];
    units: NamedOption[];
    sports: SportOption[];
    ranks: RankOption[];
};

export type PlayableSportFormData = {
    sport_id: string;
    role: string;
    position: string;
    sport_event: string;
    weight: string;
    notes: string;
};

export type MemberFormData = {
    pno: string;
    full_name: string;
    full_name_normalized: string;
    father_name: string;
    rank: string;
    gender: string;
    dob: string;
    joining_date: string;
    mobile: string;
    email: string;
    home_district_id: string;
    other_home_district: string;
    posting_district_id: string;
    current_unit_id: string;
    player_category: string;
    player_level: string;
    blood_group: string;
    caste: string;
    promotion_date: string;
    initial_rank: string;
    home_address: string;
    sport_event: string;
    playable_sports: PlayableSportFormData[];
    other_notes: string;
    team_since: string;
};

type SportDetails = {
    role: string | null;
    position: string | null;
    sport_event: string | null;
    weight: string | null;
    notes: string | null;
};

/** Member as sent to the edit page. */
export type EditableMember = {
    id: number;
    member_code: string;
    pno: string | null;
    full_name: string;
    full_name_normalized: string | null;
    father_name: string | null;
    rank: string | null;
    gender: string;
    dob: string | null;
    joining_date: string | null;
    mobile: string | null;
    email: string | null;
    home_district_id: number | null;
    other_home_district: string | null;
    posting_district_id: number | null;
    current_unit_id: number | null;
    player_category: string;
    player_level: string;
    photo_path: string | null;
    blood_group: string | null;
    caste: string | null;
    promotion_date: string | null;
    initial_rank: string | null;
    home_address: string | null;
    playable_sports: (NamedOption & SportDetails & { pivot?: SportDetails })[];
    other_notes: string | null;
    team_since: string | null;
};

export type MemberCreateProps = MemberFormOptions;

export type MemberEditProps = MemberFormOptions & {
    member: EditableMember;
    active_team_sports?: ConnectedTeamInfo[];
};
