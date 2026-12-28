import { show } from '@/actions/App/Http/Controllers/MemberController';
import {
    changelog,
    events,
    externalCoaching,
    media,
    performance,
    promotions,
    specialAchievements,
    status,
    teams,
} from '@/actions/App/Http/Controllers/MemberProfileTabController';
import type { Member } from './types';

export const MEMBER_SHOW_TABS = [
    'overview',
    'teams',
    'events',
    'performance',
    'external-coaching',
    'special-achievements',
    'promotions',
    'changelog',
    'media',
    'status',
] as const;

export type MemberShowTab = (typeof MEMBER_SHOW_TABS)[number];

export const MEMBER_TAB_LABELS: Record<MemberShowTab, string> = {
    overview: 'Overview',
    teams: 'Teams',
    events: 'Achievements',
    performance: 'Performance',
    'external-coaching': 'External coaching',
    'special-achievements': 'Special achievements',
    promotions: 'Promotions and Reward',
    changelog: 'Change log',
    media: 'Media',
    status: 'Status history',
};

/** Tab URLs that keep the list scope, so Back returns to the same list. */
export function memberTabLinks(
    member: Member,
    statusScope: string | null,
): Record<MemberShowTab, string> {
    const options = statusScope
        ? { query: { status_scope: statusScope } }
        : undefined;

    return {
        overview: show.url(member, options),
        teams: teams.url(member, options),
        events: events.url(member, options),
        performance: performance.url(member, options),
        'external-coaching': externalCoaching.url(member, options),
        'special-achievements': specialAchievements.url(member, options),
        promotions: promotions.url(member, options),
        changelog: changelog.url(member, options),
        media: media.url(member, options),
        status: status.url(member, options),
    };
}
