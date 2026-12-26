import type { PaginatedListing } from '@/components/listing-pagination';

export type AssignedCoach = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
};

export type CoachAssignment = {
    id: number;
    member?: {
        id: number;
        full_name: string;
        pno: string | null;
        mobile: string | null;
        current_status: string | null;
        rank: string | null;
    } | null;
    sport?: { id: number; name: string } | null;
    training_venue?: { id: number; name: string } | null;
    start_date: string | null;
    end_date: string | null;
    status: string;
    attendance_mode: string;
    created_at: string | null;
    updated_at: string | null;
    approved_at: string | null;
    cancellation_reason: string | null;
    completion_remarks: string | null;
    remarks: string | null;
    /** Runs today; another training of the same player does not count. */
    is_active_now: boolean;
};

export type PaginatedCoachAssignments = PaginatedListing & {
    data: CoachAssignment[];
};

export type AssignmentFilters = {
    search: string;
    status: string;
    active: string;
};
