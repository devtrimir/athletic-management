import type { CoachDocument } from '@/components/external-coaches/document-viewer';

type Named = { id: number; name: string };

/** What the header and the photo card show on every tab. */
export type ExternalCoachProfile = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    photo_path: string | null;
    status: string;
};

export type ExternalCoach = ExternalCoachProfile & {
    gender: string | null;
    date_of_birth: string | null;
    address: string | null;
    district: Named | null;
    city: string | null;
    emergency_contact: string | null;
    experience_years: number | null;
    certification_details: string | null;
    remarks: string | null;
    last_login_at: string | null;
    active_assignments_count: number;
    sports: Named[];
    training_venues: Named[];
    documents: CoachDocument[];
    status_history: {
        id: number;
        status: string;
        reason: string | null;
        recorded_at: string;
        recorded_by: { name: string } | null;
    }[];
};
