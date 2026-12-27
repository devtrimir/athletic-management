export type Incharge = {
    id: number;
    full_name: string;
    pno: string;
    rank: string | null;
    mobile: string | null;
    email: string | null;
    is_active: boolean;
    remarks: string | null;
    photo_path: string | null;
};

export type InchargeAssignment = {
    id: number;
    assigned_at: string | null;
    assignment_reason: string | null;
    is_current: boolean;
    team: {
        id: number;
        name: string;
        location_label: string | null;
        session: { id: number; name: string } | null;
    } | null;
};
