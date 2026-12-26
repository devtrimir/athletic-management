import type { MemberOption } from '@/components/member-picker';
import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';

type NamedOption = { id: number; name: string };

export type VenueOption = NamedOption & { status: string };

export type SportOption = NamedOption & { is_active: boolean };

export type CoachOption = NamedOption & {
    email: string | null;
    phone: string | null;
    status: string;
};

/** Active ones, and those the edited assignment already has even if they are inactive. */
export type AssignmentFormOptions = {
    externalCoaches: CoachOption[];
    trainingVenues: VenueOption[];
    sports: SportOption[];
    statuses: string[];
    attendanceModes: string[];
};

export type EditableAssignment = {
    id: number;
    member_id: number;
    external_coach_id: number;
    training_venue_id: number;
    sport_id: number;
    start_date: string;
    end_date: string;
    training_days: string[] | null;
    training_start_time: string | null;
    training_end_time: string | null;
    attendance_mode: string;
    permission_reference_number: string | null;
    status: string;
    cancellation_reason: string | null;
    completion_remarks: string | null;
    coach_history_access: boolean;
    remarks: string | null;
    member?: MemberOption | null;
    permission_document?: ConfidentialDocument | null;
    has_attendances?: boolean;
};

export type AssignmentFormData = {
    member_id: string;
    external_coach_id: string;
    training_venue_id: string;
    sport_id: string;
    start_date: string;
    end_date: string;
    training_days: string[];
    training_start_time: string;
    training_end_time: string;
    attendance_mode: string;
    permission_reference_number: string;
    permission_document: File | null;
    remove_permission_document: boolean;
    status: string;
    cancellation_reason: string;
    completion_remarks: string;
    coach_history_access: boolean;
    remarks: string;
};
