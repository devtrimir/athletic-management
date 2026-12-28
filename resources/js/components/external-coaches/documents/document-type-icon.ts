import {
    Award,
    CreditCard,
    FileText,
    Files,
    Fingerprint,
    ShieldCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
    combined: Files,
    aadhaar: Fingerprint,
    pan: CreditCard,
    certificate: Award,
    police_verification: ShieldCheck,
};

/** Each document type has its own icon, so the types are easy to tell apart. */
export function documentTypeIcon(type: string): LucideIcon {
    return ICONS[type] ?? FileText;
}
