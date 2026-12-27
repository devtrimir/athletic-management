import type { PaginatedListing } from '@/components/listing-pagination';

type NamedRecord = { id: number; name: string };

export type ExternalTraining = {
    id: number;
    start_date: string;
    end_date: string;
    status: string;
    external_coach: NamedRecord | null;
    training_venue: NamedRecord | null;
    sport: NamedRecord | null;
};

/** Days of attendance. Rejected records are not among the days. */
export type AttendanceNumbers = {
    days: number;
    present: number;
    late: number;
    absent: number;
    excused: number;
    not_marked: number;
    pending: number;
    rejected: number;
    /** Null when no day counts for or against the athlete. */
    percentage: number | null;
};

/** `month` is "2026-11", `label` its name. */
export type AttendanceMonth = AttendanceNumbers & {
    month: string;
    label: string;
};

export type AttendanceDay = {
    id: number;
    attendance_date: string;
    attendance_status: string;
    final_attendance_status: string;
    geo_status: string;
    review_status: string;
    distance_from_venue_meters: string | null;
    external_coach: { name: string } | null;
    training_venue: { name: string } | null;
    sport: { name: string } | null;
};

export type PerformanceUpdate = {
    id: number;
    update_date: string | null;
    performance_level: string | null;
    performance_score: number | null;
    training_summary: string;
    review_status: string;
    external_coach: { name: string } | null;
    sport: { name: string } | null;
};

export type ExternalCoachingView = 'attendance' | 'performance' | 'assignments';

/** The server sends the rows of the open view only. */
export type ExternalCoachingData = {
    /** A view without a count may not be seen by this user. */
    counts: Partial<Record<ExternalCoachingView, number>>;
    filters: { training: number | null; year: number | null };
    /** Every training and year that can be chosen. */
    trainings: ExternalTraining[];
    years: number[];
    /** Null for users who may not see the attendance. */
    summary: AttendanceNumbers | null;
} & (
    | {
          view: 'attendance';
          months: AttendanceMonth[];
          month: string | null;
          days: AttendanceDay[];
      }
    | {
          view: 'performance';
          updates: PaginatedListing & { data: PerformanceUpdate[] };
      }
    | { view: 'assignments'; assignments: ExternalTraining[] }
);
