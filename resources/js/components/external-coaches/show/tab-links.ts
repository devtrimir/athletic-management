import {
    assignments,
    documents,
    show,
} from '@/actions/App/Http/Controllers/ExternalCoachController';

export const EXTERNAL_COACH_TABS = [
    { value: 'overview', label: 'Overview', route: show },
    { value: 'documents', label: 'Documents', route: documents },
    { value: 'assignments', label: 'Assignments', route: assignments },
] as const;

export type ExternalCoachTab = (typeof EXTERNAL_COACH_TABS)[number]['value'];
