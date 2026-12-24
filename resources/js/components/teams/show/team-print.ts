import { toast } from 'sonner';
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

/** Opens the print view in a new tab, or in this one when popups are blocked. */
export function openTeamPrint(
    teamId: number,
    sessionId: number | null,
    t: (key: string) => string,
): void {
    const printUrl = players.url(teamId, {
        query: {
            filter: sessionId ? { session_id: String(sessionId) } : undefined,
            print: '1',
            print_sections: requestedPrintSections(),
            page_mode: 'landscape',
        },
    });

    if (window.open(printUrl, '_blank', 'noopener,noreferrer')) {
        return;
    }

    toast.info(t('Popup blocked. Opening print view in current tab.'));
    window.location.href = printUrl;
}
