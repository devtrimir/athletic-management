import {
    Deferred,
    Head,
    router,
    setLayoutProps,
    usePage,
} from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { index as teamsIndex } from '@/actions/App/Http/Controllers/TeamController';
import { ChangeLog } from '@/components/shared/change-log/change-log';
import type { AuditEntry } from '@/components/shared/change-log/types';
import { TabSkeleton } from '@/components/shared/tab-skeleton';
import { AddCoachDialog } from '@/components/teams/add-coach-dialog';
import { AddMemberDialog } from '@/components/teams/add-member/add-member-dialog';
import { BackfillMembersDialog } from '@/components/teams/backfill/backfill-members-dialog';
import { CloneTeamDialog } from '@/components/teams/clone-team-dialog';
import { TeamInchargePanel } from '@/components/teams/incharge/team-incharge-panel';
import { CoachesTab } from '@/components/teams/show/coaches/coaches-tab';
import { sessionContext } from '@/components/teams/show/helpers';
import { OverviewTab } from '@/components/teams/show/overview-tab';
import { PlayersTab } from '@/components/teams/show/players/players-tab';
import { usePlayersTab } from '@/components/teams/show/players/use-players-tab';
import { EMPTY_ROSTER_FILTER } from '@/components/teams/show/roster-filter';
import type { RosterFilter } from '@/components/teams/show/roster-filter';
import { CloseSessionDialog } from '@/components/teams/show/session/close-session-dialog';
import { ReactivateSessionDialog } from '@/components/teams/show/session/reactivate-session-dialog';
import { useCloseSession } from '@/components/teams/show/session/use-close-session';
import { useReactivateSession } from '@/components/teams/show/session/use-reactivate-session';
import { teamTabUrl } from '@/components/teams/show/tab-links';
import type { TeamProfileTab } from '@/components/teams/show/tab-links';
import { teamPrintUrl } from '@/components/teams/show/team-print';
import { TeamProfileHeader } from '@/components/teams/show/team-profile-header';
import { TeamTabList } from '@/components/teams/show/team-tab-list';
import type {
    CoachAssignmentRow,
    Counts,
    InchargeHistoryRow,
    InchargeOption,
    Session,
    SportOption,
    Team,
    TeamMemberMovementRow,
    TeamMemberRow,
    TeamSessionStatus,
} from '@/components/teams/show/types';
import { useAutoPrint } from '@/components/teams/show/use-auto-print';
import { useIdSelection } from '@/components/teams/show/use-id-selection';
import { useTeamShortcuts } from '@/components/teams/show/use-team-shortcuts';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { openInNewTab } from '@/lib/open-in-new-tab';
import type { RankOption } from '@/lib/ranks';

const TAB_CONTENT_CLASS =
    'data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-2 data-[state=active]:duration-300';

type Props = {
    team: Team;
    activeTab: TeamProfileTab;
    counts?: Counts;
    sessionStatus: TeamSessionStatus;
    sessions: Session[];
    sports?: SportOption[];
    selectedSessionId: number | null;
    members?: TeamMemberRow[];
    removedMembers?: TeamMemberRow[];
    removedCoaches?: CoachAssignmentRow[];
    memberMovements?: TeamMemberMovementRow[];
    coaches?: CoachAssignmentRow[];
    inchargeHistory?: InchargeHistoryRow[];
    auditLog?: AuditEntry[];
    incharges: InchargeOption[];
    ranks: RankOption[];
};

type InchargeErrors = Partial<
    Record<
        'assignIncharge' | 'changeIncharge' | 'removeIncharge',
        Record<string, string>
    >
>;

function hasInchargeErrors(errors: InchargeErrors | undefined): boolean {
    return [
        errors?.assignIncharge,
        errors?.changeIncharge,
        errors?.removeIncharge,
    ].some((bag) => Object.keys(bag ?? {}).length > 0);
}

export default function TeamsShow({
    team,
    activeTab,
    counts,
    sessionStatus,
    sessions,
    selectedSessionId,
    members,
    removedMembers = [],
    removedCoaches = [],
    memberMovements,
    coaches,
    inchargeHistory,
    auditLog,
    incharges,
    ranks,
    sports,
}: Props) {
    const { t } = useTranslation();
    const { errors } = usePage<{ errors?: InchargeErrors }>().props;
    const [addMemberOpen, setAddMemberOpen] = useState(false);
    const [backfillOpen, setBackfillOpen] = useState(false);
    const [addCoachOpen, setAddCoachOpen] = useState(false);
    const [cloneOpen, setCloneOpen] = useState(false);
    const [coachFilter, setCoachFilter] =
        useState<RosterFilter>(EMPTY_ROSTER_FILTER);
    const coachSelection = useIdSelection();

    const isSessionActive = sessionStatus.status === 'active';
    const { selectedSession, view, hasFutureSession } = sessionContext(
        sessions,
        selectedSessionId,
    );

    const visitTab = useCallback(
        (tab: TeamProfileTab) =>
            router.visit(teamTabUrl(team.id, tab, selectedSessionId), {
                preserveScroll: true,
                preserveState: true,
            }),
        [team.id, selectedSessionId],
    );
    // Not a click, so a new tab would be blocked: the print view replaces this page.
    const autoPrint = useCallback(
        () => window.location.assign(teamPrintUrl(team.id, selectedSessionId)),
        [team.id, selectedSessionId],
    );

    const playersTab = usePlayersTab(() => visitTab('players'));
    const closeSession = useCloseSession(team.id, selectedSessionId);
    const reactivateSession = useReactivateSession({
        teamId: team.id,
        sessionId: selectedSessionId,
        removedMembers,
        removedCoaches,
        onActivated: () => {
            playersTab.selection.clear();
            coachSelection.clear();
        },
    });

    useAutoPrint(autoPrint);
    useTeamShortcuts({
        onAddMember: () => setAddMemberOpen(true),
        onAddCoach: () => setAddCoachOpen(true),
        onClone: () => setCloneOpen(true),
    });

    // The incharge form reports its errors on its own tab.
    useEffect(() => {
        if (activeTab !== 'incharge' && hasInchargeErrors(errors)) {
            visitTab('incharge');
        }
    }, [activeTab, errors, visitTab]);

    setLayoutProps({
        breadcrumbs: [
            { title: t('Teams'), href: teamsIndex.url() },
            { title: team.name },
        ],
    });

    return (
        <>
            <Head title={team.name} />

            <ReactivateSessionDialog
                reactivateSession={reactivateSession}
                ranks={ranks}
            />
            <CloseSessionDialog closeSession={closeSession} />
            <AddMemberDialog
                open={addMemberOpen}
                onOpenChange={setAddMemberOpen}
                team={team}
                sessions={sessions}
                sports={sports}
                selectedSessionId={selectedSessionId}
                onAdded={playersTab.handleAdded}
            />
            <BackfillMembersDialog
                open={backfillOpen}
                onOpenChange={setBackfillOpen}
                team={team}
                sessions={sessions}
                selectedSessionId={selectedSessionId}
            />
            <AddCoachDialog
                open={addCoachOpen}
                onOpenChange={setAddCoachOpen}
                team={team}
            />
            <CloneTeamDialog
                open={cloneOpen}
                onOpenChange={setCloneOpen}
                team={team}
                sessions={sessions}
                members={members}
                coaches={coaches}
            />

            <div className="space-y-5">
                <TeamProfileHeader
                    team={team}
                    sessions={sessions}
                    selectedSessionId={selectedSessionId}
                    selectedSession={selectedSession}
                    sessionView={view}
                    sessionStatus={sessionStatus}
                    playerCount={counts?.players_count ?? 0}
                    coachCount={counts?.coaches_count ?? 0}
                    removedCount={removedMembers.length}
                    onPrint={() =>
                        openInNewTab(teamPrintUrl(team.id, selectedSessionId))
                    }
                    onClone={
                        hasFutureSession ? () => setCloneOpen(true) : undefined
                    }
                    onToggleSession={
                        isSessionActive
                            ? closeSession.start
                            : reactivateSession.start
                    }
                />

                <Tabs value={activeTab} className="space-y-3">
                    <TeamTabList
                        teamId={team.id}
                        selectedSessionId={selectedSessionId}
                        counts={counts}
                    />

                    <TabsContent value="overview" className={TAB_CONTENT_CLASS}>
                        <OverviewTab
                            team={team}
                            selectedSession={selectedSession}
                            sessionStatusLabel={sessionStatus.label}
                            counts={counts}
                            removedCount={removedMembers.length}
                        />
                    </TabsContent>

                    <TabsContent value="players" className={TAB_CONTENT_CLASS}>
                        <PlayersTab
                            teamId={team.id}
                            selectedSessionId={selectedSessionId}
                            currentSessionId={
                                view === 'current' && selectedSession
                                    ? selectedSession.id
                                    : null
                            }
                            state={playersTab}
                            members={members}
                            removedMembers={removedMembers}
                            memberMovements={memberMovements}
                            ranks={ranks}
                            onAdd={() => setAddMemberOpen(true)}
                            onBackfill={
                                view === 'archived'
                                    ? () => setBackfillOpen(true)
                                    : undefined
                            }
                        />
                    </TabsContent>

                    <TabsContent value="coaches" className={TAB_CONTENT_CLASS}>
                        <CoachesTab
                            teamId={team.id}
                            coaches={coaches}
                            filter={coachFilter}
                            onFilterChange={setCoachFilter}
                            selection={coachSelection}
                            onAdd={() => setAddCoachOpen(true)}
                        />
                    </TabsContent>

                    <TabsContent value="incharge" className={TAB_CONTENT_CLASS}>
                        <Deferred
                            data="inchargeHistory"
                            fallback={
                                <div className="rounded-xl border bg-card p-6">
                                    <Skeleton className="h-24 w-full" />
                                </div>
                            }
                        >
                            <TeamInchargePanel
                                teamId={team.id}
                                teamIsActive={isSessionActive}
                                currentAssignment={
                                    team.current_incharge_assignment
                                }
                                history={inchargeHistory}
                                incharges={incharges}
                            />
                        </Deferred>
                    </TabsContent>

                    <TabsContent
                        value="changelog"
                        className={TAB_CONTENT_CLASS}
                    >
                        <Deferred
                            data="auditLog"
                            fallback={
                                <TabSkeleton rowClassName="h-14 w-full" />
                            }
                        >
                            <ChangeLog
                                entries={auditLog}
                                primaryEntity="Team"
                                storageKey="team-changelog-view"
                            />
                        </Deferred>
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}
