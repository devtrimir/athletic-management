import type { PaginatedListing } from '@/components/listing-pagination';

export type ListedAttendance = {
    id: number;
    attendance_date: string;
    attendance_status: string;
    corrected_attendance_status: string | null;
    geo_status: string;
    review_status: string;
    distance_from_venue_meters: string | null;
    flag_reason: string | null;
    member: {
        id: number;
        photo_path: string | null;
        full_name: string;
        pno: string | null;
    };
    external_coach: { id: number; name: string };
    training_venue: { name: string };
    assignment: { sport: { name: string } | null } | null;
};

export type PaginatedAttendances = PaginatedListing & {
    data: ListedAttendance[];
    per_page?: number;
};

/** The filters this page uses; the "only" filters are '1' when they are on. */
export type AttendanceFilters = {
    q: string | null;
    /** Set by the link on the page of an athlete. */
    member_id: string | null;
    member_query: string | null;
    external_coach_id: string | null;
    training_venue_id: string | null;
    sport_id: string | null;
    date_from: string | null;
    date_to: string | null;
    attendance_status: string | null;
    geo_status: string | null;
    review_status: string | null;
    flagged_only: string | null;
    outside_radius_only: string | null;
    missing_location_only: string | null;
    low_accuracy_only: string | null;
};
