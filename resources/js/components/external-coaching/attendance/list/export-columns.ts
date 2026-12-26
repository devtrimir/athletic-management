/** Columns the Excel file and the print can have. The keys must match EXPORT_COLUMNS in ExternalTrainingAttendanceController. */
export const COLUMN_GROUPS: {
    label: string;
    columns: { key: string; label: string }[];
}[] = [
    {
        label: 'Core',
        columns: [
            { key: 'record_id', label: 'Record ID' },
            { key: 'date', label: 'Date' },
            { key: 'submitted_at', label: 'Submitted At' },
            { key: 'attendance_status', label: 'Attendance Status' },
            {
                key: 'corrected_attendance_status',
                label: 'Corrected Attendance Status',
            },
            { key: 'geo_status', label: 'Geo Status' },
            { key: 'review_status', label: 'Review Status' },
        ],
    },
    {
        label: 'People',
        columns: [
            { key: 'member', label: 'Member' },
            { key: 'pno', label: 'PNO' },
            { key: 'external_coach', label: 'External Coach' },
            { key: 'coach_phone', label: 'Coach Phone' },
            { key: 'coach_email', label: 'Coach Email' },
        ],
    },
    {
        label: 'Training',
        columns: [
            { key: 'assignment_id', label: 'Assignment ID' },
            { key: 'venue', label: 'Venue' },
            { key: 'venue_snapshot', label: 'Venue Snapshot' },
            { key: 'sport', label: 'Sport' },
            { key: 'assignment_status', label: 'Assignment Status' },
            { key: 'assignment_start_date', label: 'Assignment Start Date' },
            { key: 'assignment_end_date', label: 'Assignment End Date' },
            { key: 'training_start_time', label: 'Training Start Time' },
            { key: 'training_end_time', label: 'Training End Time' },
            { key: 'attendance_mode', label: 'Attendance Mode' },
        ],
    },
    {
        label: 'Review',
        columns: [
            { key: 'flag_reason', label: 'Flag Reason' },
            { key: 'coach_remarks', label: 'Coach Remarks' },
            { key: 'review_remarks', label: 'Review Remarks' },
            { key: 'reviewed_by', label: 'Reviewed By' },
            { key: 'reviewed_at', label: 'Reviewed At' },
        ],
    },
    {
        label: 'Location',
        columns: [
            { key: 'distance_meters', label: 'Distance (m)' },
            { key: 'submitted_latitude', label: 'Submitted Latitude' },
            { key: 'submitted_longitude', label: 'Submitted Longitude' },
            {
                key: 'submitted_gps_accuracy_m',
                label: 'Submitted GPS Accuracy (m)',
            },
            {
                key: 'venue_latitude_snapshot',
                label: 'Venue Latitude Snapshot',
            },
            {
                key: 'venue_longitude_snapshot',
                label: 'Venue Longitude Snapshot',
            },
            { key: 'allowed_radius_meters', label: 'Allowed Radius (m)' },
        ],
    },
    {
        label: 'Photo & Device',
        columns: [
            { key: 'photo_file_name', label: 'Photo File Name' },
            { key: 'photo_source', label: 'Photo Source' },
            { key: 'photo_mime_type', label: 'Photo MIME Type' },
            { key: 'photo_size_bytes', label: 'Photo Size (bytes)' },
            { key: 'photo_dimensions', label: 'Photo Dimensions' },
            { key: 'photo_uploaded_at', label: 'Photo Uploaded At' },
            { key: 'submitted_source', label: 'Submitted Source' },
            { key: 'ip_address', label: 'IP Address' },
            { key: 'browser_timezone', label: 'Browser Timezone' },
        ],
    },
    {
        label: 'Check In/Out',
        columns: [
            { key: 'check_in_at', label: 'Check In At' },
            { key: 'check_in_latitude', label: 'Check In Latitude' },
            { key: 'check_in_longitude', label: 'Check In Longitude' },
            {
                key: 'check_in_gps_accuracy_m',
                label: 'Check In GPS Accuracy (m)',
            },
            { key: 'check_in_distance_meters', label: 'Check In Distance (m)' },
            { key: 'check_in_geo_status', label: 'Check In Geo Status' },
            { key: 'check_out_at', label: 'Check Out At' },
            { key: 'check_out_latitude', label: 'Check Out Latitude' },
            { key: 'check_out_longitude', label: 'Check Out Longitude' },
            {
                key: 'check_out_gps_accuracy_m',
                label: 'Check Out GPS Accuracy (m)',
            },
            {
                key: 'check_out_distance_meters',
                label: 'Check Out Distance (m)',
            },
            { key: 'check_out_geo_status', label: 'Check Out Geo Status' },
            { key: 'duration_minutes', label: 'Duration (minutes)' },
        ],
    },
];

export const DEFAULT_COLUMNS = [
    'record_id',
    'date',
    'submitted_at',
    'member',
    'pno',
    'external_coach',
    'venue',
    'sport',
    'attendance_status',
    'corrected_attendance_status',
    'geo_status',
    'review_status',
    'distance_meters',
    'reviewed_by',
];

export const ALL_COLUMNS = COLUMN_GROUPS.flatMap((group) =>
    group.columns.map((column) => column.key),
);
