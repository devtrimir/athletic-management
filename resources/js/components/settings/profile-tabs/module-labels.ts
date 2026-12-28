import { COACH_TAB_LABELS } from '@/components/coaches/show/tab-links';
import { EXTERNAL_COACH_TABS } from '@/components/external-coaches/show/tab-links';
import { INCHARGE_SHOW_TABS } from '@/components/incharges/show/tab-links';
import { MEMBER_TAB_LABELS } from '@/components/members/show/tab-links';
import { TEAM_TAB_LABELS } from '@/components/teams/show/tab-links';
import type { ProfileModule } from '@/hooks/use-is-tab-shown';

function labelsOf(
    tabs: readonly { value: string; label: string }[],
): Record<string, string> {
    return Object.fromEntries(tabs.map(({ value, label }) => [value, label]));
}

/** Names of the modules and of their tabs, the same as on the profile pages. */
export const MODULE_LABELS: Record<
    ProfileModule,
    { label: string; tabs: Record<string, string> }
> = {
    members: { label: 'Athletes', tabs: MEMBER_TAB_LABELS },
    coaches: { label: 'Coaches', tabs: COACH_TAB_LABELS },
    incharges: {
        label: 'Team prabharis',
        tabs: labelsOf(INCHARGE_SHOW_TABS),
    },
    'external-coaches': {
        label: 'External coaches',
        tabs: labelsOf(EXTERNAL_COACH_TABS),
    },
    teams: { label: 'Teams', tabs: TEAM_TAB_LABELS },
};
