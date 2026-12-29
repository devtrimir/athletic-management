import { show } from '@/actions/App/Http/Controllers/InchargeController';
import {
    achievements,
    changelog,
    media,
    promotions,
    specialAchievements,
    status,
    teams,
} from '@/actions/App/Http/Controllers/InchargeProfileTabController';

export const INCHARGE_SHOW_TABS = [
    { value: 'overview', label: 'Overview', route: show },
    { value: 'achievements', label: 'Achievements', route: achievements },
    { value: 'teams', label: 'Teams', route: teams },
    {
        value: 'special-achievements',
        label: 'Special achievements',
        route: specialAchievements,
    },
    { value: 'promotions', label: 'Promotions & rewards', route: promotions },
    { value: 'media', label: 'Media', route: media },
    { value: 'status', label: 'Status history', route: status },
    { value: 'changelog', label: 'Change log', route: changelog },
] as const;

export type InchargeShowTab = (typeof INCHARGE_SHOW_TABS)[number]['value'];
