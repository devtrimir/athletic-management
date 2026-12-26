import type { CoachDocument } from '@/components/external-coaches/document-viewer';

type NamedOption = { id: number; name: string };

export type ExternalCoachFormOptions = {
    statuses: string[];
    sports: NamedOption[];
    trainingVenues: NamedOption[];
};

export type EditableExternalCoach = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    status: string;
    experience_years: number | null;
    city: string | null;
    remarks: string | null;
    photo_path: string | null;
    sport_ids: string[];
    training_venue_ids: string[];
    documents: CoachDocument[];
};

/** A document that is added with the form. The key tells the rows apart. */
export type NewDocument = { key: number; type: string; file: File | null };

export type ExternalCoachFormData = {
    name: string;
    email: string;
    phone: string;
    password: string;
    experience_years: string;
    status: string;
    status_reason: string;
    city: string;
    remarks: string;
    photo: File | null;
    remove_photo: boolean;
    sport_ids: string[];
    training_venue_ids: string[];
    documents: NewDocument[];
};
