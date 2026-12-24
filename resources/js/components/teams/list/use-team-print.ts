import { useState } from 'react';
import { toast } from 'sonner';
import { appendFilters } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import { players as teamPlayers, print as printTeams } from '@/routes/teams';
import type { RosterSections, TeamReport } from './roster-sections';
import {
    defaultSections,
    hasRemovedPlayers,
    sectionNames,
    sectionsParam,
} from './roster-sections';
import type { Team, TeamFilters } from './types';

export type PageMode = 'portrait' | 'landscape';

/** Print dialog of one team, or of all listed teams when `team` is null. */
export function useTeamPrint(teams: Team[], filters: TeamFilters) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [team, setTeam] = useState<Team | null>(null);
    const [sections, setSections] = useState<RosterSections>(
        defaultSections(true),
    );
    const [pageMode, setPageMode] = useState<PageMode>('landscape');

    function openDialog(target: Team | null) {
        setTeam(target);
        setSections(
            defaultSections(hasRemovedPlayers(target ? [target] : teams)),
        );
        setPageMode('landscape');
        setOpen(true);
    }

    function teamUrl(target: Team): string {
        return teamPlayers.url(target, {
            query: {
                filter: filters.session_id
                    ? { session_id: filters.session_id }
                    : undefined,
                print: '1',
                print_sections: sectionsParam(
                    sections,
                    hasRemovedPlayers([target]),
                ),
                page_mode: pageMode,
            },
        });
    }

    function allTeamsUrl(report: TeamReport): string {
        const params = new URLSearchParams();

        appendFilters(params, filters);

        if (report === 'sankhyatmak') {
            params.append('print_sections', 'all');
            params.append('report', report);
        } else {
            params.append('print_sections', sectionsParam(sections, true));
        }

        params.append('page_mode', pageMode);

        return `${printTeams.url()}?${params.toString()}`;
    }

    function openInNewTab(url: string, blockedMessage: string) {
        if (window.open(url, '_blank', 'noopener,noreferrer')) {
            return;
        }

        toast.error(blockedMessage);
        window.open(url, '_self');
    }

    const showRemoved = hasRemovedPlayers(team ? [team] : teams);

    return {
        open,
        setOpen,
        team,
        sections,
        setSections,
        pageMode,
        setPageMode,
        showRemoved,
        canPrint: sectionNames(sections, showRemoved).length > 0,
        openForTeam: (target: Team) => openDialog(target),
        openForAll: () => openDialog(null),
        print: () => {
            openInNewTab(
                team ? teamUrl(team) : allTeamsUrl('roster'),
                t('Popup blocked. Opening print view in current tab.'),
            );
            setOpen(false);
        },
        printSankhyatmak: () =>
            openInNewTab(
                allTeamsUrl('sankhyatmak'),
                t('Popup blocked. Opening report in current tab.'),
            ),
    };
}

export type TeamPrintState = ReturnType<typeof useTeamPrint>;
