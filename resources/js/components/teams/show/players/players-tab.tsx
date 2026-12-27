import { Deferred } from '@inertiajs/react';
import { ArchiveRestore, Trash2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { MemberQuickView } from '@/components/members/quick-view/member-quick-view';
import { TabSkeleton } from '@/components/shared/tab-skeleton';
import { MEMBER_ROLES } from '@/components/teams/team-roles';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { uniqueSessions } from '../helpers';
import { matchesRosterFilter } from '../roster-filter';
import { RosterFilterBar } from '../roster-filter-bar';
import type { TeamMemberMovementRow, TeamMemberRow } from '../types';
import { EditMembershipDialog } from './edit-membership-dialog';
import { PlayersTable } from './players-table';
import { RemoveMembersDialog } from './remove-members-dialog';
import { RemovedPlayers } from './removed-players';
import { RosterMovement } from './roster-movement';
import { useEditMembership } from './use-edit-membership';
import type { PlayersTabState } from './use-players-tab';
import { useRemoveMembers } from './use-remove-members';

type Props = {
    teamId: number;
    selectedSessionId: number | null;
    /** Set only when the current session is on screen. */
    currentSessionId: number | null;
    state: PlayersTabState;
    members?: TeamMemberRow[];
    removedMembers?: TeamMemberRow[];
    memberMovements?: TeamMemberMovementRow[];
    ranks: RankOption[];
    onAdd: () => void;
    onBackfill?: () => void;
};

export function PlayersTab({
    teamId,
    selectedSessionId,
    currentSessionId,
    state,
    members = [],
    removedMembers = [],
    memberMovements = [],
    ranks,
    onAdd,
    onBackfill,
}: Props) {
    const { t } = useTranslation();
    const [quickViewId, setQuickViewId] = useState<number | null>(null);
    const removeMembers = useRemoveMembers(teamId, selectedSessionId, state);
    const editMembership = useEditMembership(teamId);
    const { filter, selection } = state;

    const matchesFilter = (row: TeamMemberRow) =>
        matchesRosterFilter(
            row,
            [
                row.member?.full_name,
                row.member?.full_name_normalized,
                row.member?.pno,
            ],
            filter,
        );
    const visibleMembers = members.filter(matchesFilter);

    return (
        <div className="space-y-3">
            <div className="rounded-lg border bg-card p-3 dark:bg-slate-950/70">
                <Deferred data="members" fallback={<></>}>
                    <RosterFilterBar
                        filter={filter}
                        onChange={state.setFilter}
                        sessions={uniqueSessions(members)}
                        roles={MEMBER_ROLES.map((role) => ({
                            value: role,
                            label: t(role),
                        }))}
                        resultCount={visibleMembers.length}
                    />
                </Deferred>
                <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
                    {selection.ids.size > 0 && (
                        <Button
                            size="sm"
                            variant="destructive"
                            onClick={() =>
                                removeMembers.start(
                                    members.filter(
                                        ({ member }) =>
                                            member &&
                                            selection.ids.has(member.id),
                                    ),
                                )
                            }
                        >
                            <Trash2 className="mr-1.5 h-4 w-4" />
                            {t('Remove selected (:count)').replace(
                                ':count',
                                String(selection.ids.size),
                            )}
                        </Button>
                    )}
                    {onBackfill && (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={onBackfill}
                        >
                            <ArchiveRestore className="mr-1.5 h-4 w-4" />
                            {t('Backfill')}
                        </Button>
                    )}
                    <Button
                        size="sm"
                        onClick={onAdd}
                        title={t('Add member (⌘⇧M)')}
                    >
                        <UserPlus className="mr-1.5 h-4 w-4" />
                        {t('Add member')}
                    </Button>
                </div>
            </div>

            <Deferred
                data="members"
                fallback={<TabSkeleton rowClassName="h-10 w-full" />}
            >
                <PlayersTable
                    rows={visibleMembers}
                    currentSessionId={currentSessionId}
                    selection={selection}
                    highlightedIds={state.highlightedIds}
                    ranks={ranks}
                    onQuickView={setQuickViewId}
                    onEdit={editMembership.start}
                    onRemove={(row) => removeMembers.start([row])}
                />
            </Deferred>

            <Deferred data="removedMembers" fallback={<></>}>
                <RemovedPlayers
                    teamId={teamId}
                    sessionId={selectedSessionId}
                    rows={removedMembers.filter(matchesFilter)}
                    totalCount={removedMembers.length}
                    selection={state.removedSelection}
                    ranks={ranks}
                    onEdit={editMembership.start}
                />
            </Deferred>

            <RosterMovement
                movements={memberMovements}
                open={state.movementOpen}
                onOpenChange={state.setMovementOpen}
            />

            <RemoveMembersDialog removeMembers={removeMembers} />
            <EditMembershipDialog editMembership={editMembership} />
            <MemberQuickView
                memberId={quickViewId}
                open={quickViewId !== null}
                onClose={() => setQuickViewId(null)}
            />
        </div>
    );
}
