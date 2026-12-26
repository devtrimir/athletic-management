export type Athlete = {
    pno: string | null;
    full_name: string;
    player_category: string | null;
    player_level: string | null;
    current_status: string | null;
};

export type AthleteAssignment = {
    id: number;
    start_date: string;
    end_date: string;
    training_venue: { name: string };
    sport: { name: string };
};

export type AthleteAttendance = {
    id: number;
    attendance_date: string;
    attendance_status: string;
    final_attendance_status: string;
    review_status: string;
    review_remarks: string | null;
    geo_status: string;
    submitted_at: string;
    coach_remarks: string | null;
};

export type AthletePerformanceUpdate = {
    id: number;
    update_date: string;
    performance_level: string | null;
    performance_score: number | null;
    training_summary: string;
    improvement_notes: string | null;
    injury_or_fitness_notes: string | null;
    next_focus: string | null;
    review_status: string;
    review_remarks: string | null;
    sport: { name: string };
};

export type HistoryTab = 'attendance' | 'performance';

/** A month as "2026-12" with its name and its number of records. */
export type MonthOption = { value: string; label: string; count: number };

export type MonthFilters = { month: string; months: MonthOption[] };

/** The server sends only the records of the open tab. */
export type AthletePageProps = {
    athlete: Athlete;
    /** The training that runs today comes first. */
    assignments: AthleteAssignment[];
    readOnly: boolean;
    tabLinks: Record<HistoryTab, string>;
    tabCounts: Record<HistoryTab, number>;
} & (
    | {
          activeTab: 'attendance';
          attendances: AthleteAttendance[];
          attendanceFilters: MonthFilters;
      }
    | {
          activeTab: 'performance';
          performanceUpdates: AthletePerformanceUpdate[];
          performanceFilters: MonthFilters;
      }
);
