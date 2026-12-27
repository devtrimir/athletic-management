export type DashboardAssignment = {
    id: number;
    start_date: string;
    end_date: string;
    training_start_time?: string | null;
    training_end_time?: string | null;
    status: string;
    member: {
        id: number;
        pno: string | null;
        full_name: string;
        current_status: string | null;
    };
    training_venue: { name: string };
    sport: { name: string };
};

export type DashboardSummary = {
    active_assignments: number;
    sports_covered: number;
    training_venues: number;
};
