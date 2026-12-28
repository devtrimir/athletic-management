import { show } from '@/actions/App/Http/Controllers/CoachController';
import {
    achievements,
    assignments,
    certifications,
    changelog,
    media,
    promotions,
    specialAchievements,
    sports,
    status,
} from '@/actions/App/Http/Controllers/CoachProfileTabController';

export const COACH_SHOW_TABS = [
    'overview',
    'assignments',
    'sports',
    'certifications',
    'achievements',
    'special-achievements',
    'promotions',
    'media',
    'changelog',
    'status',
] as const;

export type CoachShowTab = (typeof COACH_SHOW_TABS)[number];

export const COACH_TAB_LABELS: Record<CoachShowTab, string> = {
    overview: 'Overview',
    assignments: 'Teams',
    sports: 'Sports',
    certifications: 'Certifications',
    achievements: 'Achievements',
    'special-achievements': 'Special achievements',
    promotions: 'Promotions & Rewards',
    media: 'Media',
    changelog: 'Change log',
    status: 'Status history',
};

export function coachTabUrl(coachId: number, tab: CoachShowTab): string {
    const routes = {
        overview: show,
        assignments,
        sports,
        certifications,
        achievements,
        'special-achievements': specialAchievements,
        promotions,
        media,
        changelog,
        status,
    };

    return routes[tab].url(coachId);
}
