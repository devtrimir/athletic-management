import { show } from '@/actions/App/Http/Controllers/TeamController';
import { index as exportTeams } from '@/actions/App/Http/Controllers/TeamExportController';
import { defaultSections, sectionsParam } from './roster-sections';
import type { Team, TeamFilters } from './types';

/** Profile of the team in the session being viewed. */
export function teamShowUrl(team: Team, filters: TeamFilters): string {
    const url = show.url(team);

    return filters.session_id
        ? `${url}?filter[session_id]=${filters.session_id}`
        : url;
}

/** Excel file of one team, with its default sections. */
export function teamExportUrl(team: Team, filters: TeamFilters): string {
    const params = new URLSearchParams();
    const hasRemoved = team.removed_players_count > 0;

    params.append('ids[]', String(team.id));

    if (filters.session_id) {
        params.append('filter[session_id]', filters.session_id);
    }

    if (filters.is_active) {
        params.append('filter[is_active]', filters.is_active);
    }

    params.append(
        'export_sections',
        sectionsParam(defaultSections(hasRemoved), hasRemoved),
    );

    return `${exportTeams.url()}?${params.toString()}`;
}
