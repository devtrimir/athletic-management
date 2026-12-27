import type { ConfidentialDocument } from '@/components/shared/confidential-document-preview';
import type { SportsCalendar } from '../types';

export type EditableCalendar = SportsCalendar & {
    report_pdf: ConfidentialDocument | null;
};

export type CalendarFormData = {
    year: string;
    competition_name: string;
    proposed_month: string;
    proposed_month_annual: string;
    proposed_venue: string;
    report_arrived: boolean;
    report_pdf: File | null;
};
