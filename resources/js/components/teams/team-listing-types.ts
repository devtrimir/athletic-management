import type { PaginatedListing } from '@/components/listing-pagination';

type CurrentInchargeAssignment = {
    id: number;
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

export type Team = {
    id: number;
    name: string;
    in_charge: string | null;
    location_type: 'unit' | 'district';
    location_label: string | null;
    is_active: boolean;
    listing_is_active: boolean;
    session_status: 'active' | 'carried_forward' | 'inactive';
    session_status_label: string;
    players_count: number;
    removed_players_count: number;
    men_players_count: number;
    men_gd_players_count: number;
    men_non_gd_players_count: number;
    women_players_count: number;
    women_gd_players_count: number;
    women_non_gd_players_count: number;
    male_players_count: number;
    female_players_count: number;
    captains_count: number;
    reserves_count: number;
    coaches_count: number;
    session: { id: number; name: string } | null;
    district: { id: number; name: string } | null;
    unit: { id: number; name: string } | null;
    current_incharge_assignment?: CurrentInchargeAssignment;
};

export type PaginatedTeams = PaginatedListing & { data: Team[] };
