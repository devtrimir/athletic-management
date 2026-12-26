import { index as exportTeam } from '@/actions/App/Http/Controllers/TeamExportController';
import { players } from '@/routes/teams';

export function teamExportUrl(
    teamId: number,
    sessionId: number | null,
): string {
    const params = new URLSearchParams();
    params.append('ids[]', String(teamId));

    if (sessionId) {
        params.append('filter[session_id]', String(sessionId));
    }

    return `${exportTeam.url()}?${params.toString()}`;
}

/** The sections asked for in the page URL, or 'all'. */
function requestedPrintSections(): string {
    const sections = (
        new URLSearchParams(window.location.search).get('print_sections') ?? ''
    )
        .split(',')
        .map((value) => value.trim().toLowerCase().replace(/\s+/g, '_'))
        .filter(Boolean);

    return sections.length === 0 || sections.includes('all')
        ? 'all'
        : sections.join(',');
}

/** Address of the team's print view. */
export function teamPrintUrl(teamId: number, sessionId: number | null): string {
    return players.url(teamId, {
        query: {
            filter: sessionId ? { session_id: String(sessionId) } : undefined,
            print: '1',
            print_sections: requestedPrintSections(),
            page_mode: 'landscape',
        },
    });
}
