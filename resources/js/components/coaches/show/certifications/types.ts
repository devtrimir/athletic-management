import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';

export type CoachCertification = {
    id: number;
    name: string;
    certificate_type: string | null;
    issuer: string | null;
    issued_at: string | null;
    expired_at?: string | null;
    attachment: ConfidentialDocument | null;
};
