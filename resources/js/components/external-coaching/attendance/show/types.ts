export type AttendanceDetails = {
    id: number;
    attendance_date: string;
    submitted_at: string | null;
    attendance_status: string;
    corrected_attendance_status: string | null;
    geo_status: string;
    review_status: string;
    flag_reason: string | null;
    coach_remarks: string | null;
    review_remarks: string | null;
    reviewed_at: string | null;
    submitted_latitude: string | null;
    submitted_longitude: string | null;
    submitted_gps_accuracy: number | null;
    distance_from_venue_meters: string | null;
    venue_latitude_snapshot: string | null;
    venue_longitude_snapshot: string | null;
    allowed_radius_meters_snapshot: number | null;
    ip_address: string | null;
    submitted_photo_mime_type: string | null;
    submitted_photo_size_bytes: number | null;
    submitted_photo_uploaded_at: string | null;
    submitted_photo_width: number | null;
    submitted_photo_height: number | null;
    submitted_photo_source: string | null;
    member: { id: number; full_name: string };
    external_coach: { id: number; name: string };
    training_venue: { name: string };
    assignment: { sport: { name: string } | null } | null;
    reviewer: { name: string } | null;
    photo: {
        name: string | null;
        preview_url: string;
        download_url: string;
    } | null;
};

/** The other records that still wait for a review. */
export type PendingQueue = { next_id: number | null; pending_count: number };
