import { COACH_TAB_LABELS } from '@/components/coaches/show/tab-links';
import { INCHARGE_SHOW_TABS } from '@/components/incharges/show/tab-links';
import { MEMBER_TAB_LABELS } from '@/components/members/show/tab-links';
import { TEAM_TAB_LABELS } from '@/components/teams/show/tab-links';
import type { ProfileModule } from '@/hooks/use-is-tab-shown';

/** Names of the modules and of their tabs, the same as on the profile pages. */
export const MODULE_LABELS: Record<
    ProfileModule,
    { label: string; tabs: Record<string, string> }
> = {
    members: { label: 'Athletes', tabs: MEMBER_TAB_LABELS },
    coaches: { label: 'Coaches', tabs: COACH_TAB_LABELS },
    incharges: {
        label: 'Team prabharis',
        tabs: Object.fromEntries(
            INCHARGE_SHOW_TABS.map(({ value, label }) => [value, label]),
        ),
    },
    teams: { label: 'Teams', tabs: TEAM_TAB_LABELS },
};
