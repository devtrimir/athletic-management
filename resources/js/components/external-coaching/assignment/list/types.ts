import type { PaginatedListing } from '@/components/listing-pagination';

export type ListedAssignment = {
    id: number;
    start_date: string;
    end_date: string;
    status: string;
    training_days?: string[] | null;
    training_start_time?: string | null;
    training_end_time?: string | null;
    attendance_mode?: string | null;
    permission_reference_number?: string | null;
    remarks?: string | null;
    cancellation_reason?: string | null;
    completion_remarks?: string | null;
    coach_history_access?: boolean;
    member?: {
        full_name: string;
        pno: string | null;
        photo_path: string | null;
    } | null;
    external_coach?: { name: string; phone?: string | null } | null;
    training_venue?: { name: string } | null;
    sport?: { name: string } | null;
};

export type PaginatedAssignments = PaginatedListing & {
    data: ListedAssignment[];
};

export type AssignmentFilters = {
    member_query?: string | null;
    coach_query?: string | null;
    status?: string | null;
    sport_id?: string | null;
    start_date_from?: string | null;
    start_date_to?: string | null;
};

/** Choices of the filters. */
export type AssignmentFilterLists = {
    statuses: string[];
    sports: { id: number; name: string }[];
};

/** Data the server sends to the list of external coaching assignments. */
export type AssignmentsIndexProps = AssignmentFilterLists & {
    assignments: PaginatedAssignments;
    filters: AssignmentFilters;
};
