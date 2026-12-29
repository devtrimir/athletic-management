import { changelog, coaches, incharge, players, show } from '@/routes/teams';

export type TeamProfileTab =
    | 'overview'
    | 'players'
    | 'coaches'
    | 'incharge'
    | 'changelog';

export const TEAM_TAB_LABELS: Record<TeamProfileTab, string> = {
    overview: 'Overview',
    players: 'Players',
    coaches: 'Coaches',
    incharge: 'Team Prabhari',
    changelog: 'Change log',
};

/** Tab URLs that keep the selected session. */
export function teamTabUrl(
    teamId: number,
    tab: TeamProfileTab,
    sessionId: number | null,
): string {
    const routes = { overview: show, players, coaches, incharge, changelog };
    const options = sessionId
        ? { query: { filter: { session_id: sessionId } } }
        : undefined;

    return routes[tab].url(teamId, options);
}
