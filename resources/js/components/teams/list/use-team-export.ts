import { useState } from 'react';
import { index as exportTeams } from '@/actions/App/Http/Controllers/TeamExportController';
import { appendFilters } from '@/hooks/use-listing-filters';
import type { TeamReport } from './roster-sections';
import {
    defaultSections,
    hasRemovedPlayers,
    sectionsParam,
} from './roster-sections';
import type { PaginatedTeams, TeamFilters } from './types';

/** Export of the ticked teams, or of everything matching the filters. */
export function useTeamExport(
    teams: PaginatedTeams,
    filters: TeamFilters,
    selectedIds: Set<number>,
) {
    const [open, setOpen] = useState(false);
    const [sections, setSections] = useState(defaultSections(true));
    const allowRemoved = hasRemovedPlayers(teams.data);

    function url(report: TeamReport): string {
        const params = new URLSearchParams();

        if (selectedIds.size > 0) {
            selectedIds.forEach((id) => params.append('ids[]', String(id)));
        } else {
            appendFilters(params, filters);
        }

        params.append('export_sections', sectionsParam(sections, allowRemoved));

        if (report === 'sankhyatmak') {
            params.append('report', report);
        }

        return `${exportTeams.url()}?${params.toString()}`;
    }

    return { open, setOpen, sections, setSections, allowRemoved, url };
}

export type TeamExportState = ReturnType<typeof useTeamExport>;
