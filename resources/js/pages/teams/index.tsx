import { Head } from '@inertiajs/react';
import { useState } from 'react';
import TeamController from '@/actions/App/Http/Controllers/TeamController';
import { ListingLayout } from '@/components/data-table/listing-layout';
import { ListingPagination } from '@/components/listing-pagination';
import { ArchivedSessionBanner } from '@/components/teams/list/archived-session-banner';
import { ExportTeamsDialog } from '@/components/teams/list/export-teams-dialog';
import { InchargeDialog } from '@/components/teams/list/incharge-dialog';
import { ListActions } from '@/components/teams/list/list-actions';
import { PrintTeamsDialog } from '@/components/teams/list/print-teams-dialog';
import { StatusTabs } from '@/components/teams/list/status-tabs';
import { TEAMS_TABLE } from '@/components/teams/list/table-columns';
import { teamFilterPills } from '@/components/teams/list/team-filter-pills';
import { teamExportUrl, teamShowUrl } from '@/components/teams/list/team-urls';
import { TeamsTable } from '@/components/teams/list/teams-table';
import type { Team, TeamsIndexProps } from '@/components/teams/list/types';
import { useTeamExport } from '@/components/teams/list/use-team-export';
import { useTeamFilters } from '@/components/teams/list/use-team-filters';
import { useTeamPrint } from '@/components/teams/list/use-team-print';
import { viewedSession } from '@/components/teams/list/viewed-session';
import { TeamQuickView } from '@/components/teams/quick-view/team-quick-view';
import { useIdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';

export default function TeamsIndex({
    teams,
    filters,
    selectedSessionId,
    sessions,
    perPage,
    ...lists
}: TeamsIndexProps) {
    const { t } = useTranslation();
    const teamFilters = useTeamFilters(filters, perPage);
    const { search, setSearch, hasFilters } = teamFilters;
    // Kept while moving between pages, so rows of several pages can be exported.
    const selection = useIdSelection();
    const teamExport = useTeamExport(teams, filters, selection.ids);
    const teamPrint = useTeamPrint(teams.data, filters);
    const [quickViewId, setQuickViewId] = useState<number | null>(null);
    const [inchargeTeam, setInchargeTeam] = useState<Team | null>(null);
    const viewed = viewedSession({ filters, sessions, selectedSessionId });

    return (
        <>
            <Head title={t('Teams')} />

            <ListingLayout
                title={t('Teams')}
                description={t('Manage teams')}
                search={{
                    value: search,
                    onChange: setSearch,
                    placeholder: t('Search team or in-charge…'),
                }}
                columnChoice={TEAMS_TABLE}
                actions={
                    <ListActions
                        sessions={sessions}
                        sessionId={viewed.id}
                        onSessionChange={teamFilters.changeSession}
                        selectedCount={selection.ids.size}
                        isEmpty={teams.total === 0}
                        teamExport={teamExport}
                        teamPrint={teamPrint}
                    />
                }
                tabs={
                    <StatusTabs
                        filters={filters}
                        statusUrl={teamFilters.statusUrl}
                    />
                }
                filters={teamFilterPills(teamFilters, lists, t)}
                hasFilters={hasFilters}
                onClearFilters={() => {
                    selection.clear();
                    teamFilters.clear();
                }}
                resultCount={teams.total}
                banner={
                    viewed.isArchived &&
                    viewed.session &&
                    viewed.currentSession ? (
                        <ArchivedSessionBanner
                            sessionName={viewed.session.name}
                            currentSessionName={viewed.currentSession.name}
                        />
                    ) : null
                }
                footer={
                    <ListingPagination
                        paginator={teams}
                        itemLabel={t('teams')}
                        rowsPerPage={perPage}
                        className="shrink-0 shadow-sm"
                    />
                }
            >
                <TeamsTable
                    teams={teams}
                    hasActiveFilters={hasFilters}
                    selectedIds={selection.ids}
                    onToggleRow={selection.toggle}
                    onTogglePage={() =>
                        selection.togglePage(teams.data.map((team) => team.id))
                    }
                    onQuickView={setQuickViewId}
                    onOpenIncharge={setInchargeTeam}
                    onPrint={teamPrint.openForTeam}
                    showUrl={(team) => teamShowUrl(team, filters)}
                    exportUrl={(team) => teamExportUrl(team, filters)}
                />
            </ListingLayout>

            <ExportTeamsDialog
                teamExport={teamExport}
                selectedCount={selection.ids.size}
                totalCount={teams.total}
            />
            <PrintTeamsDialog teamPrint={teamPrint} />
            <InchargeDialog
                team={inchargeTeam}
                onClose={() => setInchargeTeam(null)}
            />
            <TeamQuickView
                teamId={quickViewId}
                open={quickViewId !== null}
                sessionId={viewed.id}
                sessionName={viewed.session?.name ?? null}
                historical={viewed.isArchived}
                onClose={() => setQuickViewId(null)}
            />
        </>
    );
}

TeamsIndex.layout = {
    breadcrumbs: [{ title: 'Teams', href: TeamController.index.url() }],
};
