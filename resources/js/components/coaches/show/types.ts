import type { CoachPromotion } from '@/components/coaches/promotions-tab';
import type { CoachCertification } from './certifications/types';
import type { CoachSport } from './sports/types';

export type CoachAssignment = {
    id: number;
    role: string;
    team_name: string | null;
    session_name: string | null;
    team?: { id: number; name: string } | null;
    session?: { id: number; name: string } | null;
    is_current: boolean;
    assigned_at: string | null;
    removed_at: string | null;
    notes: string | null;
};

export type LinkedMember = {
    id: number;
    member_code?: string;
    full_name: string;
    pno?: string | null;
    current_status?: string | null;
};

type MasterOption = {
    id: number;
    code: string | null;
    name: string;
    short_name: string | null;
};

export type Coach = {
    id: number;
    full_name: string;
    display_name: string | null;
    email: string | null;
    gender: string | null;
    date_of_birth: string | null;
    coach_status: string | null;
    bio: string | null;
    address: string | null;
    pno: string | null;
    mobile: string | null;
    photo_path: string | null;
    member_id?: number | null;
    linked_member?: LinkedMember | null;
    nis_master?: MasterOption | null;
    team_activity_status?: 'active' | 'inactive';
    rank_master?: MasterOption | null;
    certifications?: CoachCertification[];
    promotions?: CoachPromotion[];
    sports?: CoachSport[];
};
