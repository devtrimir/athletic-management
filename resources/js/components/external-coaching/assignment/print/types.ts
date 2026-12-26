export type PrintedAssignment = {
    id: number;
    member: string | null;
    pno: string | null;
    external_coach: string | null;
    venue: string | null;
    sport: string | null;
    start_date: string | null;
    end_date: string | null;
    status: string;
    attendance_mode: string | null;
};

/** Data the server sends to the print page. */
export type AssignmentsPrintProps = {
    assignments: PrintedAssignment[];
    filters: {
        status: string | null;
        memberQuery: string | null;
        coachQuery: string | null;
        startDateFrom: string | null;
        startDateTo: string | null;
    };
    sportName: string | null;
    printedAt: string;
};
